/** Save the current try-on frame as a photo, flipped the way the shopper sees it. */
export function saveSnapshot(stage: HTMLElement) {
  const video = [...stage.querySelectorAll("video")].at(-1);
  if (!video?.videoWidth) return;

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const context = canvas.getContext("2d")!;
  context.scale(-1, 1);
  context.drawImage(video, -canvas.width, 0);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "try-on.jpg";
    link.click();
    URL.revokeObjectURL(link.href);
  }, "image/jpeg", 0.92);
}
