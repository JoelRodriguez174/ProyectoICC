import { describe, it, expect } from 'vitest'
import { convertImageToWebp, formatBytes } from '../../src/utils/imageToWebp'

describe('imageToWebp', () => {
  it('rechaza archivos vacíos, no-imagen o mayores a 15 MB', async () => {
    await expect(convertImageToWebp(null)).rejects.toThrow(/No se seleccionó/)

    const textFile = new File(['hola'], 'doc.txt', { type: 'text/plain' })
    await expect(convertImageToWebp(textFile)).rejects.toThrow(/no es una imagen/)

    const hugeFakeFile = { name: 'big.png', type: 'image/png', size: 16 * 1024 * 1024 }
    await expect(convertImageToWebp(hugeFakeFile)).rejects.toThrow(/15 MB/)
  })

  it('formatea bytes correctamente', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(16782)).toBe('16.4 KB')
    expect(formatBytes(2 * 1024 * 1024)).toBe('2.00 MB')
  })
})
