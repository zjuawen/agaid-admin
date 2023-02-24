<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" label-position="top" ref="dataForm" @keyup.enter.native="dataFormSubmit()">
                <el-col :span="16">
                    <el-card>
                        <div slot="header" class="clearfix">
                            <span class="text-bold">公告信息</span>
                        </div>
                        <el-form-item label="标题" prop="title">
                            <el-input v-model="dataForm.title" placeholder="标题"></el-input>
                        </el-form-item>
                        <el-form-item label="内容" prop="content">
                            <tinymce v-model="dataForm.content"></tinymce>
                        </el-form-item>
                    </el-card>
                </el-col>
                <el-col :span="8">
                    <el-card class="wl-margin-bottom-sm">
                        <div class="flex flex-ai-center">
                            <el-button v-if="!loading&&dataForm.published_at" class="flex-main" type="primary" @click="handlePublished(false)">取消发布</el-button>
                            <el-button v-else-if="!loading" class="flex-main" type="primary" :disabled="dataForm.id==0" @click="handlePublished(true)">发布</el-button>
                            <el-button class="flex-main" type="success" @click="dataFormSubmit">保存</el-button>
                        </div>
                    </el-card>
                    <el-card label="属性" class="wl-margin-bottom-sm">
                        <div slot="header" class="clearfix">
                            <span>属性</span>
                        </div>
                        <el-form-item label="排序" prop="sort">
                            <el-input v-model="dataForm.sort" placeholder="排序，从小到大，默认100"></el-input>
                        </el-form-item>
                        <el-form-item label="发布时间" prop="sort">
                            <el-date-picker
                                v-model="dataForm.published_at"
                                class="w-full-i"
                                type="datetime"
                                align="center"
                                value-format="yyyy-MM-dd HH:mm:ss"
                                placeholder="发布时间">
                            </el-date-picker>
                        </el-form-item>
                    </el-card>
                    <el-card class="wl-margin-bottom-sm" :body-style="{padding: '10px'}">
                        <div slot="header" class="flex flex-ai-center">
                            <span class="flex-main">封面图</span>
                            <el-button class="pull-right wl-padding-0" type="text" @click="handleRemove">清除</el-button>
                            <el-button class="pull-right wl-padding-0" type="text" @click="handleShowMedia('image', 'image')">媒体库</el-button>
                        </div>
                        <el-form-item prop="image" class="wl-margin-bottom-0">
                            <el-upload
                                v-loading="uploadLoading.image"
                                element-loading-text="上传中"
                                class="flow-hide text-center cover-thumb"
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
                        <div class="flex flex-ai-center">
                            <div class="flex-main">作者</div>
                            <div>{{dataForm.author.username||'-'}}</div>
                        </div>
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
                title: '',
                type: 1,
                sort: 100,
                content: '',
                image: {},
                author: {}
            },
            dataRule: {
                title: [
                    { required: true, message: '标题不能为空', trigger: 'blur' }
                ],
                content: [
                    { required: true, message: '内容不能为空', trigger: 'blur' }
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
            this.dataForm.type = this.$route.query.type || 1
            this.loading = false
        }
    },
    mounted () {
    },
    methods: {
        // 获取详情
        handleInit (id) {
            if (id) {
                this.$http.request(['bulletins_info', id], {}, false, true).then(({data}) => {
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
                    if (!submitData.views) {
                        submitData.views = 0
                    }
                    if (!submitData.sort) {
                        submitData.sort = 100
                    }
                    if (submitData.id) {
                        this.$http.request(['bulletins_update', submitData.id], submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.handleInit(data.id)
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    } else {
                        delete submitData['id']
                        submitData.published_at = null
                        submitData['author'] = this.userId
                        if (!submitData.image.id) {
                            submitData.image = null
                        }
                        this.$http.request('bulletins_save', submitData, false, true).then(({data}) => {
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
        },
        // 发布
        handlePublished(isPublish) {
            let uri = isPublish ? 'bulletins_publish' : 'bulletins_unpublish'
            if (!isPublish) {
                this.$confirm(`取消发布该内容会自动将其更改为草稿，确定要将其取消发布?`, '提示', {
                    confirmButtonText: '确定',
                    cancelButtonText: '取消',
                    type: 'warning'
                }).then(() => {
                    this.$http.request([uri, this.dataForm.id], {}, false, true).then(({data}) => {
                        if (data && data.id) {
                            this.$message.success('操作成功')
                            this.handleInit(data.id)
                        }
                    })
                }).catch(() => {})
            } else {
                this.$confirm(`确定要发布该公告吗?`, '提示', {
                    confirmButtonText: '确定',
                    cancelButtonText: '取消',
                    type: 'warning'
                }).then(() => {
                    this.$http.request([uri, this.dataForm.id], {}, false, true).then(({data}) => {
                        if (data && data.id) {
                            this.$message.success('操作成功')
                            this.handleInit(data.id)
                        }
                    })
                }).catch(() => {})
            }
        }
    }
}
</script>
<style lang="scss" scoped>

</style>