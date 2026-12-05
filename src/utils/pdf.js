
import api from '../api/axios'

function isIOS() {
  const userAgent = window.navigator.userAgent || ''

  const isAppleMobile = /iPad|iPhone|iPod/.test(userAgent)

  const isIPadDesktop =
    window.navigator.platform === 'MacIntel' &&
    window.navigator.maxTouchPoints > 1

  return isAppleMobile || isIPadDesktop
}

function createPdfBlob(response) {
  return new Blob([response.data], {
    type: 'application/pdf',
  })
}

async function getErrorMessage(error) {
  const data = error.response?.data

  if (data instanceof Blob) {
    try {
      const text = await data.text()
      const parsed = JSON.parse(text)

      return parsed.detail || 'Une erreur est survenue.'
    } catch {
      return 'Impossible de récupérer le fichier PDF.'
    }
  }

  return (
    data?.detail ||
    'Impossible de récupérer le fichier PDF.'
  )
}

function openPdfInBrowser(blob, newWindow = null) {
  const url = URL.createObjectURL(blob)

  if (newWindow && !newWindow.closed) {
    newWindow.location.href = url
  } else {
    window.location.href = url
  }

  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 120000)

  return url
}

export async function previewProductPdf(slug) {
  const previewWindow = window.open('about:blank', '_blank')

  try {
    const response = await api.get(
      `/products/${encodeURIComponent(slug)}/preview/`,
      {
        responseType: 'blob',

        // Important: DRF negotiates JSON, while the view
        // returns the PDF as a FileResponse.
        headers: {
          Accept: 'application/json',
        },
      },
    )

    const blob = createPdfBlob(response)

    openPdfInBrowser(blob, previewWindow)

    return true
  } catch (error) {
    if (previewWindow && !previewWindow.closed) {
      previewWindow.close()
    }

    throw new Error(await getErrorMessage(error))
  }
}

export async function downloadOrderPdf(
  code,
  productTitle = 'KaraShop',
) {
  const ios = isIOS()

  const downloadWindow = ios
    ? window.open('about:blank', '_blank')
    : null

  try {
    const response = await api.get(
      `/orders/download/${encodeURIComponent(code)}/`,
      {
        responseType: 'blob',

        // Do not send application/pdf to DRF here.
        headers: {
          Accept: 'application/json',
        },
      },
    )

    const blob = createPdfBlob(response)

    const safeTitle = String(productTitle)
      .replace(/[\\/:*?"<>|]/g, '-')
      .trim()

    const filename = `${safeTitle || 'KaraShop'}-${code}.pdf`

    if (ios) {
      const file = new File(
        [blob],
        filename,
        {
          type: 'application/pdf',
        },
      )

      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        if (downloadWindow && !downloadWindow.closed) {
          downloadWindow.close()
        }

        try {
          await navigator.share({
            files: [file],
            title: filename,
          })

          return {
            shared: true,
            ios: true,
          }
        } catch (shareError) {
          if (shareError.name === 'AbortError') {
            return {
              shared: false,
              cancelled: true,
              ios: true,
            }
          }
        }
      }

      openPdfInBrowser(blob, downloadWindow)

      return {
        shared: false,
        ios: true,
        message:
          'Ouvrez le menu Partager de Safari, puis choisissez Enregistrer dans Fichiers.',
      }
    }

    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.style.display = 'none'

    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(() => {
      URL.revokeObjectURL(url)
    }, 60000)

    return {
      downloaded: true,
      ios: false,
    }
  } catch (error) {
    if (downloadWindow && !downloadWindow.closed) {
      downloadWindow.close()
    }

    throw new Error(await getErrorMessage(error))
  }
}
