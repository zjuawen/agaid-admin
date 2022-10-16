import httpRequest from '@/utils/httpRequest'
import {saveAs} from 'file-saver'
import split from 'lodash/split'
import {Message} from 'element-ui'

export function downloadFile (url, params = {}, timeout = 1000 * 30, downloadCompletionHandler) {
  const fullParams = {
    url: httpRequest.adornUrl(url),
    responseType: 'arraybuffer',
    method: 'get',
    timeout: timeout,
    params: httpRequest.adornParams(params)
  }

  httpRequest(fullParams).then(response => {
    const contentType = response.headers['content-type'].trim()

    if (contentType === 'application/json') {
      const decodedString = new TextDecoder().decode(new Uint8Array(response.data))
      downloadCompletionHandler && downloadCompletionHandler()
      const errorMsg = JSON.parse(decodedString).msg
      Message.error(errorMsg)
      throw new Error(errorMsg)
    }

    const headerContentDisposition = response.headers['content-disposition'] || response.headers['Content-Disposition']
    if (!headerContentDisposition) {
      downloadCompletionHandler && downloadCompletionHandler()
      const errorMsg = '响应报文找不到Header: Content-Disposition'
      Message.error(errorMsg)
      throw new Error(errorMsg)
    }
    const filenamePartStr = headerContentDisposition.split(';')
      .find(n => n.includes('filename*='))
      .replace('filename*=', '')
      .trim()
    const pieces = split(filenamePartStr, '\'\'', 2)
    const decodedFilename = decodeURIComponent(pieces[1])
    const blob = new Blob([response.data], {type: contentType})

    saveAs(blob, decodedFilename)
    downloadCompletionHandler && downloadCompletionHandler()
  }).finally(() => {
    downloadCompletionHandler && downloadCompletionHandler()
  })
}
