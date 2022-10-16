import Vue from 'vue'

export const base = {
  data () {
    return {
      baseUrl: window.SITE_CONFIG.baseUrl,
      attachmentPath: window.SITE_CONFIG.attachmentUrl,
      uploadAction: this.$http.getUrl('upload'),
      uploadHeader: {
        'Authorization': 'Bearer ' + this.$cookie.get('token')
      },
    }
  },
  computed: {
  },
  created () {
  },
  mounted() {
  },
  methods: {
    handleFetchCount(key, params, callback) {
      delete params['_start']
      delete params['_limit']
      this.$http.request(key, params, false, true).then(({data}) => {
          callback((+data||0))
      }).catch(() => {
          callback(0)
      })
    },
    handleSetAttachmentPath(url) {
      if (url.startsWith('http') || url.startsWith('https')) {
        return url
      }
      return this.baseUrl + url
    },
    // 时间显示
    handleDateView(tsString) {
      if (!tsString) {
        return ''
      }
      return new Date(tsString).toLocaleString("cn", {hour12: false});
    },
    // 日期格式化 yyyy-MM-dd
    handleFormatDate(d, type) {
        if (!d) {
            return ''
        }
        let date = null
        if (d instanceof Date) {
            date = d
        } else {
            d = d.replace(/-/g, '/')
            date = new Date(d)
        }
        let year = date.getFullYear()
        let month = this.addDatePrefix(date.getMonth() + 1)
        let day = this.addDatePrefix(date.getDate())
        let hour = this.addDatePrefix(date.getHours())
        let minute = this.addDatePrefix(date.getMinutes())
        let second = this.addDatePrefix(date.getSeconds())

        if (type == 'month') {
          return `${month}-${day}`
        } else if (type == 'date') {
          return `${year}-${month}-${day}`
        } else if (type == 'time') {
          return `${hour}:${minute}:${second}`
        } else {
          return `${year}-${month}-${day} ${hour}:${minute}:${second}`
        }
    },
    // 给日、月添加前缀0
    addDatePrefix (d) {
        return `0${d}`.slice(-2)
    },
    // 文本换行符替换
    handleTransWord(text) {
      if (!text) {
        return '无'
      }
      let content = text.replace(/\n\n/g,'<br/>')
      return content
    }
  }
}
