const WIDTH = 240;
const HEIGHT = 320;

/** The current try-on frame as a small portrait photo, flipped the way the shopper sees it. */
export function takeSnapshot(stage: HTMLElement) {
  const video = [...stage.querySelectorAll("video")].at(-1);
  if (!video?.videoWidth) return null;

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d")!;
  const scale = Math.max(WIDTH / video.videoWidth, HEIGHT / video.videoHeight);
  const width = video.videoWidth * scale;
  const height = video.videoHeight * scale;
  context.translate(WIDTH, 0);
  context.scale(-1, 1);
  context.drawImage(video, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height);

  return canvas.toDataURL("image/jpeg", 0.85);
}
