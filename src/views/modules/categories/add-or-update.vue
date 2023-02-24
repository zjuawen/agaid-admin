<template>
    <el-dialog
        z-index="2001"
        width="30%"
        :title="!dataForm.id ? '新增' : '修改'"
        :close-on-click-modal="false"
        :visible.sync="visible">
        <el-form ref="dataForm" label-width="100px" :model="dataForm" :rules="dataRule">
            <el-form-item label="品种名称" prop="name" class="is-required">
                <el-input v-model="dataForm.name" placeholder="品种名称"></el-input>
            </el-form-item>
            <el-form-item label="父品种" prop="parent">
                <categories ref="categories" placeholder="父品种" v-model="dataForm.parent" type="1" :level="2" @change.user="handleChangeParent" />
            </el-form-item>
            <el-form-item label="缩略图" prop="thumb">
                <div class="flex flex-ai-end">
                    <el-upload
                        v-loading="uploadLoading.image"
                        element-loading-text="上传中"
                        class="inline relative flow-hide"
                        name="files"
                        accept="image/*"
                        list-type="picture"
                        :limit="1"
                        :action="uploadAction"
                        :headers="uploadHeader"
                        :data="uploadData"
                        :on-remove="handleRemove"
                        :on-progress="handleUploadImageProgress"
                        :on-success="handleUploadCallback"
                        :file-list="thumbList">
                        <el-button size="small" type="primary">点击上传</el-button>
                        <div slot="tip" class="el-upload__tip">
                            或从<el-button class="" type="text" @click="handleShowMedia('thumb', 'image')">媒体库</el-button>选择
                        </div>
                    </el-upload>
                </div>
            </el-form-item>
            <el-form-item label="排序" prop="sort">
                <el-input v-model="dataForm.sort" type="number" placeholder="排序-从小到大，默认100"></el-input>
            </el-form-item>

        <media :visible.sync="showMedia" :accept.sync="mediaAccept" :zIndex="2000" @select="handleMediaCallback"></media>
        </el-form>
        <span slot="footer" class="dialog-footer">
            <el-button :loading="submitLoading" @click="visible = false">取消</el-button>
            <el-button type="primary" :loading="submitLoading" @click="handleSave()">确定</el-button>
        </span>
    </el-dialog>
</template>

<script>
import { treeDataTranslate } from '@/utils'
import { base } from '@/mixins/base'
import Icon from '@/icons'
export default {
    mixins: [ base ],
    data () {
        return {
            visible: false,
            submitLoading: false,
            showMedia: false,
            mediaKey: '',
            mediaAccept: '',
            dataForm: {
                type: 1,
                level: 1,
                name: '',
                slug: '',
                parent:'',
                sort: 100,
                thumb: null
            },
            dataRule: {
                name: [
                    { required: true, message: '品种名称不能为空', trigger: 'blur' }
                ]
            }
        }
    },
    computed: {
        thumbList() {
            if (this.dataForm.thumb && this.dataForm.thumb.id) {
                return [this.dataForm.thumb]
            }
            return []
        }
    },
    created () {},
    methods: {
        init (id) {
            this.dataForm.id = id || 0
            this.visible = true
            this.$nextTick(() => {
                this.$refs.categories.fetchCategoriesList()
                this.$refs['dataForm'].resetFields()
                if (this.dataForm.id) {
                    // 修改
                    this.$http.request(['category_info', this.dataForm.id]).then(({data}) => {
                        if (data.thumb && data.thumb.id) {
                            data.thumb.url = this.attachmentPath + data.thumb.id
                        }
                        if (data.parent) {
                            data.parent = data.parent.id + ''
                        }
                        this.dataForm = data
                    })
                }
            })
        },
        handleChangeParent(node) {
            if (node && node.id) {
                if (!node.parent) {
                    this.dataForm.level = 2
                } else {
                    this.dataForm.level = 3
                }
            } else {
                this.dataForm.level = 1                
            }
        },
        handleShowMedia(key, accept) {
            this.mediaKey = key
            this.mediaAccept = accept || ''
            this.showMedia = true
        },
        // 媒体库选择
        handleMediaCallback(file) {
            console.log(this.mediaKey, file)
            if (this.mediaKey) {
                file.url = this.attachmentPath + file.id
                this.$set(this.dataForm, this.mediaKey, file)
            }
            this.$nextTick(() => {
                console.log(this.thumbList)
            })
        },
        // 上传完成回调
        handleUploadCallback(res, file, fileList) {
            this.$set(this.uploadLoading, 'image', false)
            if (res && res.length > 0) {
                let file = res[0]
                file.url = this.attachmentPath + file.id
                this.$set(this.dataForm, 'thumb', file)
            }
        },
        // 图片预览
        handlePreview() {
            this.$refs.previewEl.$el.firstChild.click()
        },
        // 删除图片
        handleRemove(file, fileList) {
            this.$set(this.dataForm, 'thumb', {})
        },
        handleSave() {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    this.submitLoading = true
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    if (submitData.id) {
                        submitData['updated_by'] = this.userId
                        this.$http.request(['category_update', submitData.id], submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.visible = false
                                this.$emit('refreshDataList')
                            } else {
                                this.$message.error(data.msg)
                            }
                        }).finally(() => {
                            this.$set(this, 'submitLoading', false)
                        })
                    } else {
                        delete submitData['id']
                        submitData['created_by'] = this.userId
                        this.$http.request('category_save', submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.visible = false
                                this.$emit('refreshDataList')
                            } else {
                                this.$message.error(data.msg)
                            }
                        }).finally(() => {
                            this.$set(this, 'submitLoading', false)
                        })
                    }
                }
            })
        },
    }
}
</script>
