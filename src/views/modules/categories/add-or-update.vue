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
                        class="inline relative flow-hide"
                        name="files"
                        accept="image/*"
                        list-type="picture-card"
                        :action="uploadAction"
                        :headers="uploadHeader"
                        :data="uploadData"
                        :show-file-list="false"
                        :on-preview="handlePreview"
                        :on-remove="handleRemove"
                        :on-success="handleUploadCallback">
                        <el-image 
                            v-if="dataForm.thumb&&dataForm.thumb.id"
                            class="w-full h-full"
                            fit="cover"
                            :src="attachmentPath + dataForm.thumb.id"  />
                        <i v-else class="el-icon-plus text-50 color-gray box-center"></i>
                    </el-upload>
                    <el-button class="wl-padding-0 wl-margin-left-sm" type="text" @click="handleShowMedia('thumb', 'image')">媒体库</el-button>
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
            if (this.mediaKey) {
                this.$set(this.dataForm, this.mediaKey, file)
            }
        },
        // 上传完成回调
        handleUploadCallback(res, file, fileList) {
            if (res && res.length > 0) {
                let file = res[0]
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
