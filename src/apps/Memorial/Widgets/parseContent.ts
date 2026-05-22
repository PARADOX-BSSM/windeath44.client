import React from 'react';

const tagRegex =
  /<목차>(.*?)<\/목차>|<사진\s*\{(.*?)\}>(.*?)<\/사진>|<동영상>(.*?)<\/동영상>|<강조>(.*?)<\/강조>|<다음\s*\/>/g;

export const parseCustomContent = (
  root: string[],
  content: string,
): React.ReactNode[] => {
  const elements: React.ReactNode[] = [];
  root.length = 0;
  let indexIdx = 0;

  let lastIndex = 0;
  let match;

  tagRegex.lastIndex = 0;

  while ((match = tagRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const text = content.slice(lastIndex, match.index).trim();
      if (text) {
        text.split('\n').forEach((line, idx) => {
          if (line.trim())
            elements.push(
              React.createElement('p', { key: `text-${lastIndex}-${idx}` }, line),
            );
        });
      }
    }

    if (match[1]) {
      indexIdx += 1;
      root.push(match[1]);
      elements.push(
        React.createElement(
          React.Fragment,
          { key: `목차-${match.index}` },
          React.createElement('hr', {
            style: {
              width: '100%',
              height: 1,
              backgroundColor: '#cccccc',
              border: 'none',
            },
          }),
          React.createElement(
            'h2',
            {
              key: `index-${match.index}`,
              style: {
                color: '#e774dd',
                fontFamily: 'Galmuri11',
                fontSize: '1.125rem',
                fontWeight: 400,
              },
            },
            `${indexIdx}. ${match[1]}`,
          ),
        ),
      );
    } else if (match[2] && match[3]) {
      elements.push(
        React.createElement('img', {
          key: `사진-${match.index}`,
          src: match[3].trim(),
          alt: '',
          style: { width: match[2].trim() },
        }),
      );
    } else if (match[4]) {
      const videoUrl = match[4].trim();
      let embedUrl = '';

      if (videoUrl.includes('youtube.com/watch?v=')) {
        embedUrl = videoUrl.replace('watch?v=', 'embed/').split('&')[0];
      } else if (
        videoUrl.includes('youtube.com/shorts/') ||
        videoUrl.includes('youtu.be/shorts/')
      ) {
        const videoId = videoUrl.split('/shorts/')[1].split('?')[0];
        embedUrl = `https://www.youtube.com/embed/${videoId}`;
      } else if (videoUrl.includes('youtu.be/')) {
        const videoId = videoUrl.split('youtu.be/')[1].split('?')[0];
        embedUrl = `https://www.youtube.com/embed/${videoId}`;
      }

      elements.push(
        React.createElement('iframe', {
          key: `동영상-${match.index}`,
          src: embedUrl,
          width: '100%',
          height: 315,
          allowFullScreen: true,
        }),
      );
    } else if (match[5]) {
      elements.push(
        React.createElement('b', { key: `강조-${match.index}` }, match[5]),
      );
    } else if (match[0].startsWith('<다음')) {
      elements.push(
        React.createElement('p', { key: `br-${match.index}` }, React.createElement('br')),
      );
    }

    lastIndex = tagRegex.lastIndex;
  }

  if (lastIndex < content.length) {
    const remainingText = content.slice(lastIndex).trim();
    if (remainingText) {
      remainingText.split(/\n|<다음\s*\/>/).forEach((line, idx) => {
        if (line.trim())
          elements.push(
            React.createElement('p', { key: `text-end-${lastIndex}-${idx}` }, line),
          );
      });
    }
  }

  return elements;
};
