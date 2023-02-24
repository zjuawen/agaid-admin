<template>
    <el-dialog
        title="上传文件"
        :close-on-click-modal="false"
        @close="closeHandle"
        :visible.sync="visible">
        <el-upload
            v-loading="uploadLoading.image"
            element-loading-text="上传中"
            class="flow-hide text-center cover-thumb"
            drag
            multiple
            name="files"
            :action="uploadAction"
            :headers="uploadHeader"
            :data="$parent.uploadData"
            :before-upload="beforeUploadHandle"
            :on-progress="handleUploadImageProgress"
            :on-success="successHandle"
            :file-list="fileList">
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        </el-upload>
    </el-dialog>
</template>

<script>
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            visible: false,
            uploadAction: this.$http.getUrl('upload'),
            uploadHeader: {
                'Authorization': 'Bearer ' + this.$cookie.get('AGAID_WEB_TOKEN')
            },
            num: 0,
            successNum: 0,
            fileList: []
        }
    },
    methods: {
        init (id) {
            this.visible = true
        },
        // 上传之前
        beforeUploadHandle (file) {
            // if (file.type !== 'image/jpg' && file.type !== 'image/jpeg' && file.type !== 'image/png' && file.type !== 'image/gif') {
            //   this.$message.error('只支持jpg、png、gif格式的图片！')
            //   return false
            // }
            this.num++
        },
        // 上传成功
        successHandle (response, file, fileList) {
            this.$set(this.uploadLoading, 'image', false)
            this.fileList = fileList
            this.successNum++
            if (response && response.length > 0) {
                if (this.num === this.successNum) {
                    this.$confirm('操作成功, 是否继续操作?', '提示', {
                        confirmButtonText: '确定',
                        cancelButtonText: '取消',
                        type: 'warning'
                    }).catch(() => {
                        this.visible = false
                    })
                }
            } else {
                this.$message.error('上传失败')
            }
        },
        // 弹窗关闭时
        closeHandle () {
            this.fileList = []
            this.$emit('refreshDataList')
        }
    }
  }
</script>
