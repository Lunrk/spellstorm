interface Window {
  SpeechRecognition?: new () => any;
  webkitSpeechRecognition?: new () => any;
  webkitAudioContext?: typeof AudioContext;
}

declare class Hands {
  constructor(options: { locateFile: (file: string) => string });
  setOptions(options: Record<string, number>): void;
  onResults(callback: (results: any) => void): void;
  send(input: { image: HTMLVideoElement }): Promise<void>;
}

declare class Camera {
  constructor(
    video: HTMLVideoElement,
    options: {
      onFrame: () => Promise<void>;
      width: number;
      height: number;
    },
  );
  start(): void;
}
