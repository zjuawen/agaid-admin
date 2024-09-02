<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()">
                <el-col :span="16">
                    <el-card>
                        <div slot="header" class="clearfix">
                            <span class="text-bold">专家信息</span>
                        </div>
                        <el-form-item label="专家姓名" prop="name">
                            <el-input v-model="dataForm.name" placeholder="专家姓名"></el-input>
                        </el-form-item>
                        <el-form-item label="联系电话" prop="phone">
                            <el-input v-model="dataForm.phone" placeholder="联系电话"></el-input>
                        </el-form-item>
                        <el-form-item label="所在单位" prop="unit">
                            <el-input v-model="dataForm.unit" placeholder="所在单位"></el-input>
                        </el-form-item>
                        <el-form-item label="职称" prop="jtitle">
                            <el-input v-model="dataForm.jtitle" placeholder="专家职称"></el-input>
                        </el-form-item>
                        <el-form-item label="专长" prop="specialty">
                            <el-input v-model="dataForm.specialty" placeholder="专家专长"></el-input>
                        </el-form-item>
                        <el-form-item label="专家简介" prop="description">
                            <el-input v-model="dataForm.description" type="textarea" :rows="6" placeholder="专家简介"></el-input>
                        </el-form-item>
                        <el-form-item label="排序" prop="sort">
                            <el-input v-model="dataForm.sort" placeholder="排序，从小到大，默认100"></el-input>
                        </el-form-item>
                        <!-- <el-form-item label="简介" prop="content">
                            <tinymce v-model="dataForm.content"></tinymce>
                        </el-form-item> -->
                    </el-card>
                </el-col>
                <el-col :span="8">
                    <el-card class="wl-margin-bottom-sm">
                        <div class="flex flex-ai-center">
                            <el-button class="flex-main" type="success" @click="dataFormSubmit">保存</el-button>
                        </div>
                    </el-card>
                    <el-card class="wl-margin-bottom-sm" :body-style="{padding: '10px'}">
                        <div slot="header" class="flex flex-ai-center">
                            <span class="flex-main">专家头像</span>
                            <el-button class="pull-right wl-padding-0" type="text" @click="handleRemove">清除</el-button>
                            <el-button class="pull-right wl-padding-0" type="text" @click="handleShowMedia('image', 'image')">媒体库</el-button>
                        </div>
                        <el-form-item prop="image" label-width="0" class="wl-margin-bottom-0">
                                <el-upload
                                    v-loading="uploadLoading.image"
                                    element-loading-text="上传中"
                                    class="flow-hide text-center cover-thumb avatar-thumb"
                                    name="files"
                                    accept="image/*"
                                    drag
                                    :action="uploadAction"
                                    :headers="uploadHeader"
                                    :data="uploadData"
                                    :on-preview="handlePreview"
                                    :on-remove="handleRemove"
                                    :on-progress="handleUploadImageProgress"
                                    :on-success="handleUploadCallback">
                                    <el-image 
                                        v-if="dataForm.image&&dataForm.image.id"
                                        class="w-full h-full"
                                        fit="cover"
                                        :src="attachmentPath + dataForm.image.id"  />
                                    <template v-else>
                                        <i class="el-icon-upload"></i>
                                        <div class="el-upload__text">将文件拖到此处，或<br /><em>点击上传</em></div>
                                    </template>
                                </el-upload>
                        </el-form-item>
                    </el-card>
                    <el-card label="信息" class="wl-margin-bottom-sm">
                        <div slot="header" class="clearfix">
                            <span>信息</span>
                        </div>
                        <div class="flex flex-ai-center wl-margin-bottom-lg">
                            <div class="flex-main">最近更新</div>
                            <div>{{handleDateView(dataForm.updated_at)||'-'}}</div>
                        </div>
                        <!-- <div class="flex flex-ai-center">
                            <div class="flex-main">作者</div>
                            <div>{{dataForm.author.username||'-'}}</div>
                        </div> -->
                    </el-card>
                </el-col>
                
            </el-form>
        </el-row>
        <media :visible.sync="showMedia" :accept.sync="mediaAccept" @select="handleMediaCallback"></media>
        <el-image ref="previewEl" style="z-index: 101;width: 100%; height: 100%;display: none;" :src="dataForm.imagePath"></el-image>
    </div>
</template>

<script>
import { getUUID, treeDataTranslate } from '@/utils'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    inject: [ 'tabsCloseCurrentHandle' ],
    components: {  },
    data () {
        return {
            loading: true,
            showMedia: false,
            mediaKey: '',
            mediaAccept: '',
            actType: null,
            actTypeCN: [],
            categories: [],
            categoriesTree: [],
            dataForm: {
                id: 0,
                name: '',
                sort: 100,
                description: '',
                content: '',
                image: {},
                author: {}
            },
            dataRule: {
                name: [
                    { required: true, message: '姓名不能为空', trigger: 'blur' }
                ],
                content: [
                    { required: true, message: '简介不能为空', trigger: 'blur' }
                ]
            }
        }
    },
    computed: {
        userId: {
            get () { return this.$store.state.user.id }
        }
    },
    created () {
    },
    activated () {
        this.loading = true
        if (this.$route.query.id) {
            this.handleInit(this.$route.query.id)
        } else {
            this.loading = false
        }
    },
    mounted () {
    },
    methods: {
        // 获取详情
        handleInit (id) {
            if (id) {
                this.$http.request(['professors_info', id], {}, false, true).then(({data}) => {
                    if (data) {
                        this.dataForm = data
                    }
                }).finally(() => {
                    this.$set(this, 'loading', false)
                })
            } else {
                this.$nextTick(() => {
                    this.$refs['dataForm'].resetFields()
                    this.loading = false
                })
            }
        },
        // 打开媒体库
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
            this.$set(this.uploadLoading, 'image', false)
            if (res && res.length > 0) {
                let file = res[0]
                this.$set(this.dataForm, 'image', file)
            }
        },
        // 图片预览
        handlePreview() {
            this.$refs.previewEl.$el.firstChild.click()
        },
        // 删除图片
        handleRemove(file, fileList) {
            this.$set(this.dataForm, 'image', {})
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    if (!submitData.sort) {
                        submitData.sort = 100
                    }
                    if (submitData.id) {
                        this.$http.request(['professors_update', submitData.id], submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.handleInit(data.id)
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    } else {
                        delete submitData['id']
                        submitData['author'] = this.userId
                        if (!submitData.image.id) {
                            submitData.image = null
                        }
                        this.$http.request('professors_save', submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.tabsCloseCurrentHandle()
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    }
                }
            })
        }
    }
}
</script>
<style lang="scss" scoped>

</style>