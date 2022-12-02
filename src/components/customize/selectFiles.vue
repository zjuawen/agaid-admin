<template>
    <div>
        <div class="file-doc flex flex-ai-center" v-for="(file, index) in docFiles">
            <div class="flex-main text-ellipsis" :title="file.fileName"><i class="el-icon-document"></i>&nbsp;{{file.fileName}}</div>
            <el-button type="text" size="mini" @click="handleRemove(file)"><i class="el-icon-delete"></i>&nbsp;删除</el-button>
        </div>
        <div class="file-image clear">
            <div class="file-image-item" v-for="(file, index) in imageFiles">
                <el-image :z-index="5000" class="w-full h-full" fit="cover" :src="file.url" :preview-src-list="srcList"></el-image>
                <div class="file-image-oper">
                    <i class="el-icon-zoom-in wl-margin-right-xs" @click="handlePreview($event, file)"></i>
                    <i class="el-icon-delete" @click="handleRemove(file)"></i>
                </div>
            </div>
            <el-upload
                v-if="showUpload"
                ref="uploadViewer"
                class="file-upload"
                list-type="picture-card"
                :action="uploadAction"
                :headers="uploadHeader"
                :data="$parent.uploadData"
                :show-file-list="false"
                :on-success="handleUploadCallback"
                :file-list="fileList">
                <i class="el-icon-plus"></i>
            </el-upload>
        </div>
    </div>
</template>

<script>
export default {
    name: 'select-files',
    props: {
        value: {
            type: Array,
            default: () => {
                return []
            }
        },
        limit: {
            type: Number,
            default: 100
        },
        deleteWarning: {
            type: Boolean,
            default: false
        }
    },
    model: {
        prop: 'value',
        event: 'setValue'
    },
    data() {
        return {
            uploadAction: this.$http.getUrl('upload'),
            uploadHeader: {
                token: this.$cookie.get('AGAID_WEB_TOKEN')
            },
            showUpload: true
        }
    },
    computed: {
        fileList: {
            get() {
                this.$set(this, 'showUpload', (this.value.length < this.limit))
                return this.value
            },
            set(val) {
                this.$emit('setValue', val)
            }
        },
        imageFiles() {
            let files = this.fileList.filter(val => {
                let fileUrl = val.url || val.fileUrl
                return val.type == 1 || this.isImageFile(fileUrl)
            })
            return files || []
        },
        docFiles() {
            let files = this.fileList.filter(val => { 
                let fileUrl = val.url || val.fileUrl
                return (val.type == 2 || val.type == 3) || !this.isImageFile(fileUrl)
            })
            return files || []
        },
        srcList() {
            let paths = []
            if (this.imageFiles && this.imageFiles.length > 0) {
                this.imageFiles.forEach(file => {
                    paths.push(file.url)
                })
            }
            return paths
        }
    },
    created () {
    },
    methods: {
        isImageFile(url) {
            if (!url) {
                return false
            }
            //判断是否是图片 - strFilter必须是小写列举
            let filterStr = '.jpeg|.gif|.jpg|.png|.bmp|.pic|.svg|'
            if (url.indexOf('.') > -1) {
                let posi = url.lastIndexOf(".")
                let postfix = url.substring(posi, url.length) + '|'
                postfix = postfix.toLowerCase()
                if(filterStr.indexOf(postfix) > -1) {
                    return true;
                }
            }
            return false;
        },
        // 上传完成回调
        handleUploadCallback(res, file, fileList) {
            if (res.code === 0) {
                let file = res.map
                file.id = file.fileId
                file.fileUrl = file.url
                file.path = file.url
                file.url = window.SITE_CONFIG.attachmentUrl + file.url
                this.fileList.push(file)
                // this.showUpload = this.fileList.length < this.limit
                this.$refs.uploadViewer.clearFiles();
            }
        },
        // 删除图片
        handleRemove(file) {
            if (this.deleteWarning) {
                let msg = (file.type == 3 || file.type == 2 || !this.isImageFile(file.url)) ? '您确定要删除该文件吗？' : '您确定要删除该图片吗？'
                this.$confirm(msg, '提示', {
                    confirmButtonText: '确定',
                    cancelButtonText: '取消',
                    type: 'warning'
                }).then(() => {
                    this.handleDoRemove(file)
                }).catch(() => {})
            } else {
                this.handleDoRemove(file)
            }
        },
        // 删除图片
        handleDoRemove(file) {
            let idx = this.fileList.findIndex(val => {return val.fileId == file.fileId })
            if (idx > -1) {
                this.fileList.splice(idx, 1)
            }
            // this.showUpload = this.fileList.length < this.limit
        },
        // 图片预览
        handlePreview(e, file) {
            e.currentTarget.parentElement.previousElementSibling.firstElementChild.click()
        }
    }
}
</script>
<style lang="scss" scoped>
    .file {
        &-image {
            &.clear:after {
                content: ".";
                display: block;
                clear: both;
                height: 0;
                font-size: 0;
                visibility: hidden;
            }
            &-item {
                position: relative;
                float: left;
                margin-right: 10px;
                margin-bottom: 10px;
                width: 100px;
                height: 100px;
                border-radius: 6px;
                overflow: hidden;
                &:after { 
                    content: '';
                    position: absolute;
                    width: 100%;
                    height: 100%;
                    left: 0;
                    top: 0;
                    background: rgba(0,0,0,0.5);
                    z-index: 10;
                    display: none;
                }
                &:hover .file-image-oper { display: block;}
                &:hover:after { display: block;}
            }
            &-oper { 
                position: absolute;
                width: 100%;
                text-align: center;
                top: 50%;
                left: 50%;
                transform: translate(-50%,-50%);
                color: #fff;
                font-size: 20px;
                display: none;
                cursor: pointer;
                z-index: 100;
            }
        }
        &-doc {
        }
        &-upload {
        }
    }
</style>
