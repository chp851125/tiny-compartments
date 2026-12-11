const files = import.meta.glob<string>('./art/*.{webp,png}', { eager: true, query: '?url', import: 'default' })

export const art = (name: string) => files[`./art/${name}.webp`]

// 保留參照，避免瀏覽器丟掉已下載的圖
const kept: HTMLImageElement[] = []

export function preloadArt(onProgress: (ratio: number) => void) {
  const urls = Object.values(files)
  let done = 0
  return Promise.all(
    urls.map(
      (url) =>
        new Promise<void>((resolve) => {
          const img = new Image()
          img.onload = img.onerror = () => {
            onProgress(++done / urls.length)
            resolve()
          }
          img.src = url
          kept.push(img)
        }),
    ),
  )
}
