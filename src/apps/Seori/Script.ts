import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';
import { useDisplay } from '@windeath44/core/shell';
import { fetchMemorials } from '../../services/api/memorial';
import { fetchCharactersWithAnime } from '../../services/api/anime';
import { useLaunchApp } from '../../services/window/launch';
import { getWorkArea } from '../../services/window/placement';
import { GREETING, LINES, NO_VISITS, THROWN } from './lines';

export type Pose = 'default' | 'holding' | 'falling';

export interface Bubble {
  text: string;
  buttons: Array<{ label: string; onClick: () => void }>;
}

interface Point { x: number; y: number }

const GRAVITY = 0.0026;
const MAX_SPEED = 1.6;
const THROW_DISTANCE = 40;
const CLICK_DISTANCE = 5;

/** y는 바닥에서 떠 있는 높이 */
export function useSeori(width: number, height: number) {
  const launchApp = useLaunchApp();
  const { displayWidth, displayHeight } = useDisplay();
  const [position, setPosition] = useState<Point>(() => ({ x: Math.max(0, getWorkArea().width - width - 120), y: 0 }));
  const [pose, setPose] = useState<Pose>('default');
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const positionRef = useRef(position);
  const frameRef = useRef(0);
  const lineRef = useRef(Math.floor(Math.random() * LINES.length));

  const place = useCallback((next: Point) => {
    const area = getWorkArea();
    const clamped = {
      x: Math.max(0, Math.min(next.x, area.width - width)),
      y: Math.max(0, Math.min(next.y, area.height - height)),
    };
    positionRef.current = clamped;
    setPosition(clamped);
    return clamped;
  }, [width, height]);

  const say = useCallback((text: string, extra: Bubble['buttons'] = []) => {
    setBubble({ text, buttons: [...extra, { label: '닫기', onClick: () => setBubble(null) }] });
  }, []);

  const chat = useCallback(() => {
    lineRef.current = (lineRef.current + 1) % LINES.length;
    say(LINES[lineRef.current], [{ label: '다음', onClick: () => chat() }]);
  }, [say]);

  const recommend = useCallback(async () => {
    try {
      const { data }: { data: { values: Array<{ memorialId: number; characterId: number }> } } =
        await fetchMemorials({ orderBy: 'recently-updated', page: 1 });
      const pick = data.values[Math.floor(Math.random() * data.values.length)];
      if (!pick) { say(NO_VISITS); return; }
      const [found] = await fetchCharactersWithAnime([pick.characterId]);
      const name = found?.character.name ?? '이름 모를 분';
      say(`한 곳 추천해드릴게요.\n「${name}」님의 추모관은 어떠신가요?`, [
        {
          label: '방문하기',
          onClick: () => {
            setBubble(null);
            launchApp({ appId: 'app.memorial', title: `${name}의 추모관`, args: { view: 'viewer', memorialId: pick.memorialId } });
          },
        },
        { label: '다른 곳', onClick: () => { void recommend(); } },
      ]);
    } catch {
      say(NO_VISITS);
    }
  }, [say, launchApp]);

  const greet = useCallback(() => {
    say(GREETING, [
      { label: '이야기하기', onClick: chat },
      { label: '추모관 추천', onClick: () => { void recommend(); } },
    ]);
  }, [say, chat, recommend]);

  const fall = useCallback((velocity: Point, thrown: boolean) => {
    cancelAnimationFrame(frameRef.current);
    setPose('falling');
    let { x: vx, y: vy } = velocity;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(32, now - last);
      last = now;
      vy -= GRAVITY * dt;
      const { y } = place({ x: positionRef.current.x + vx * dt, y: positionRef.current.y + vy * dt });
      if (y > 0 || vy > 0) {
        frameRef.current = requestAnimationFrame(step);
        return;
      }
      setPose('default');
      if (thrown) say(THROWN);
    };
    frameRef.current = requestAnimationFrame(step);
  }, [place, say]);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  // 브라우저 크기나 화면 비율이 바뀌면 벽과 바닥에 맞춰 다시 세운다.
  // 비율 설정은 브라우저 resize 이벤트를 일으키지 않으므로 화면 자체의 크기를 따른다.
  useEffect(() => { place(positionRef.current); }, [place, displayWidth, displayHeight]);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    cancelAnimationFrame(frameRef.current);

    const origin = positionRef.current;
    const start = { x: e.clientX, y: e.clientY };
    let moved = 0;
    let velocity: Point = { x: 0, y: 0 };
    let last = { ...start, time: e.timeStamp };

    const onMove = (move: PointerEvent) => {
      moved = Math.max(moved, Math.hypot(move.clientX - start.x, move.clientY - start.y));
      if (moved < CLICK_DISTANCE) return;
      setPose('holding');
      setBubble(null);
      const dt = Math.max(1, move.timeStamp - last.time);
      const limit = (speed: number) => Math.max(-MAX_SPEED, Math.min(MAX_SPEED, speed));
      velocity = { x: limit((move.clientX - last.x) / dt), y: limit((last.y - move.clientY) / dt) };
      last = { x: move.clientX, y: move.clientY, time: move.timeStamp };
      place({ x: origin.x + move.clientX - start.x, y: origin.y + start.y - move.clientY });
    };
    const onEnd = (end: PointerEvent) => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', onEnd);
      target.removeEventListener('pointercancel', onEnd);
      if (moved < CLICK_DISTANCE) { greet(); return; }
      // 멈췄다가 놓으면 던진 것이 아니다.
      const released = end.timeStamp - last.time > 80 ? { x: 0, y: 0 } : velocity;
      fall(released, positionRef.current.y > THROW_DISTANCE);
    };
    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', onEnd);
    target.addEventListener('pointercancel', onEnd);
  }, [place, greet, fall]);

  return { position, pose, bubble, greet, onPointerDown };
}
