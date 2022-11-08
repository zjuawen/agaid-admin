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
      uploadData: {
        'fileInfo': JSON.stringify({alternativeText: 'webadmin', caption: 'webadmin'}),
        'path': ('webadmin/'+this.handleFormatDate(new Date(), 'date-upload'))
      },
      dictKey: 'dict_',
      dictData: {},
      authStatusCls: ['info', 'success', 'warning'],
      showMedia: false,
      mediaKey: '',
      mediaAccept: '',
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
    handleShowMedia(key, accept) {
        this.mediaKey = key
        this.mediaAccept = accept || ''
        this.showMedia = true
    },
    // 媒体库选择
    handleMediaCallback(file) {
        if (this.mediaKey) {
            this.$set(this.dataForm, this.mediaKey, file)
        }
    },
    // 获取字典
    getDataDict (val, callback) {
        if (!val) {
            this.$message.error('缺少key')
            return
        }
        let isarray = val.constructor === Array
        let key = isarray ? val : [val]

        this.$http.request('dict_list', { type_in: key }, false).then(({data}) => {
            console.log(data)
            if (data) {
                this.dictData = this.dictClassify(data, key)
                callback && callback()
            } else {
                this.$message.error('获取字典失败')
            }
        })
    },
    // 字典分组
    dictClassify (data, key) {
        let obj = {}, dictKey = this.dictKey
        for (var i = 0; i <= key.length - 1; i++) {
            obj[dictKey + key[i]] = {name: '', list: []}
        }
        if (data && data.length > 0) {
            for (let i = 0; i <= data.length - 1; i++) {
                let item = data[i]
                if (obj.hasOwnProperty(dictKey + item.type)) {
                    obj[dictKey + item.type].name = item.type
                    obj[dictKey + item.type].list.push(item)
                }
            }
        }
        return obj
    },
    // 获取字典by className
    getDictByClassName (className) {
        let items = []
        let key = this.dictKey + className
        if (this.dictData.hasOwnProperty(key)) {
            items = this.dictData[key].list
        }
        return items
    },
    // 字典翻译
    transDict (className, itemValue) {
        let cn = ''
        let key = this.dictKey + className
        if (this.dictData.hasOwnProperty(key)) {
            let itemList = this.dictData[key].list
            for (let i = 0; i <= itemList.length - 1; i++) {
                if (itemList[i].code == itemValue) {
                    cn = itemList[i].value
                    break
                }
            }
        }
        return cn
    },
    // 字典列表转对象使用
    handleTranslateDictToObj(item) {
        let dictItems = {}
        item.forEach(val => {
            dictItems[val.type + '_' + val.code] = val.value
        })
        return dictItems
    },
    // 时间显示
    handleDateView(tsString) {
      if (!tsString) {
        return ''
      }
      return this.handleFormatDate(new Date(tsString).toLocaleString("cn", {hour12: false}), 'full');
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
        } else if (type == 'date-upload') {
          return `${year}${month}${day}`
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
