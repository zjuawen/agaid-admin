<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" label-width="80px" ref="dataForm" @keyup.enter.native="dataFormSubmit()">
                <el-col :span="16">
                    <el-card>
                        <div slot="header" class="clearfix">
                            <span class="text-bold">资讯信息</span>
                        </div>
                        <el-form-item label="标题" prop="title">
                            <el-input v-model="dataForm.title" placeholder="标题"></el-input>
                        </el-form-item>
                        <el-form-item label="类型" prop="type">
                            <el-radio-group v-model="dataForm.type" size="small">
                                <el-radio-button v-for="item in typeDict" :label="item.code">{{item.value}}</el-radio-button>
                            </el-radio-group>
                        </el-form-item>
                        <el-form-item label="分类">
                            <el-cascader
                                class="w-full"
                                v-model="dataForm.categories"
                                :options="categoryTree"
                                :props="categoryProps"
                                clearable></el-cascader>
                        </el-form-item>
                        <el-form-item label="置顶" prop="is_top">
                            <el-switch v-model="dataForm.is_top" active-color="#409EFF">置顶</el-switch>
                        </el-form-item>
                        <el-form-item label="开启报名" prop="is_sign">
                            <el-switch v-model="dataForm.is_sign" active-color="#409EFF">开启报名</el-switch>
                        </el-form-item>
                        <el-form-item label="描述" prop="description">
                            <el-input v-model="dataForm.description" type="textarea" :rows="6" placeholder="描述"></el-input>
                        </el-form-item>
                        <el-form-item v-if="dataForm.type==1" label="内容" prop="content">
                            <tinymce v-model="dataForm.content"></tinymce>
                        </el-form-item>
                    </el-card>
                </el-col>
                <el-col :span="8">
                    <el-card class="wl-margin-bottom-sm">
                        <div class="flex flex-ai-center">
                            <el-button v-if="isAuth('news:publish')&&!loading&&dataForm.published_at" class="flex-main" type="primary" @click="handlePublished(false)">取消发布</el-button>
                            <el-button v-else-if="!loading" class="flex-main" type="primary" :disabled="dataForm.id==0" @click="handlePublished(true)">发布</el-button>
                            <el-button class="flex-main" type="success" @click="dataFormSubmit">保存</el-button>
                        </div>
                    </el-card>
                    <el-card class="wl-margin-bottom-sm" :body-style="{padding: '10px'}">
                        <div slot="header" class="flex flex-ai-center">
                            <span class="flex-main">封面图</span>
                            <el-button class="pull-right wl-padding-0" type="text" @click="handleRemove">清除</el-button>
                            <el-button class="pull-right wl-padding-0" type="text" @click="handleShowMedia('image', 'image')">媒体库</el-button>
                        </div>
                        <el-form-item prop="image" label-width="0" class="wl-margin-bottom-0">
                            <!-- <el-upload
                                class="uploader flow-hide"
                                name="files"
                                accept="image/*"
                                :action="uploadAction"
                                :headers="uploadHeader"
                                :data="uploadData"
                                :show-file-list="false"
                                :on-preview="handlePreview"
                                :on-remove="handleRemove"
                                :on-success="handleUploadCallback">
                                <el-image 
                                    v-if="dataForm.image&&dataForm.image.id"
                                    class="w-full h-full"
                                    fit="contain"
                                    :src="attachmentPath + dataForm.image.id"  />
                                <i v-else class="el-icon-plus text-50 color-gray box-center"></i>
                            </el-upload> -->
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
                    <el-card v-if="dataForm.type==2" class="wl-margin-bottom-sm" :body-style="{padding: '10px'}">
                        <div slot="header" class="flex flex-ai-center">
                            <span class="flex-main">视频</span>
                            <!-- <el-button v-if="dataForm.video&&dataForm.video.id" class="pull-right wl-padding-0" type="text" @click="handleUploadThumb">生成缩略图</el-button> -->
                            <el-button class="pull-right wl-padding-0" type="text" @click="handleShowMedia('video', 'video')">媒体库</el-button>
                        </div>
                        <el-form-item prop="image" label-width="0" class="wl-margin-bottom-0">
                            <!-- <el-upload
                                class="uploader flow-hide"
                                name="files"
                                accept="video/*"
                                :action="uploadAction"
                                :headers="uploadHeader"
                                :data="uploadData"
                                :show-file-list="false"
                                :on-preview="handlePreview"
                                :on-remove="handleRemove"
                                :on-progress="handleUploadVideoProgress"
                                :on-success="handleUploadVideoCallback">
                                <video v-if="dataForm.video&&dataForm.video.id" class="el-upload-list__item-thumbnail w-full h-full" :ref="'video_'+dataForm.video.id" :src="attachmentPath+dataForm.video.id" />
                                <i v-else class="el-icon-plus text-50 color-gray box-center"></i>
                            </el-upload> -->
                            <el-upload
                                v-loading="uploadLoading.video"
                                element-loading-text="上传中"
                                class="flow-hide text-center cover-thumb"
                                name="files"
                                accept="video/*"
                                drag
                                :action="uploadAction"
                                :headers="uploadHeader"
                                :data="uploadData"
                                :on-remove="handleRemoveVideo"
                                :on-progress="handleUploadVideoProgress"
                                :on-success="handleUploadVideoCallback">
                                <video 
                                    v-if="dataForm.video&&dataForm.video.id" 
                                    class="el-upload-list__item-thumbnail w-full h-full" 
                                    :ref="'video_'+dataForm.video.id" 
                                    :src="attachmentPath+dataForm.video.id" />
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
                            <div>{{dataForm.author?(dataForm.author.username||'-'):'-'}}</div>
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
            typeDict: [],
            treeLoading: false,
            categoryList: [],
            categoryTree: [],
            categoryProps: {
                label: 'name',
                value: 'id',
                multiple: true
            },
            dataForm: {
                id: 0,
                title: '',
                description: '',
                content: '',
                images: {},
                video: {},
                type: 1,
                is_top: false,
                is_sign: false,
                author: {},
                categories: []
            },
            dataRule: {
                title: [
                    { required: true, message: '标题不能为空', trigger: 'blur' }
                ],
                type: [
                    { required: true, message: '请选择类型', trigger: 'blur' }
                ],
                // categories: [
                //     { required: true, message: '请选择分类', trigger: 'blur' }
                // ]
            }
        }
    },
    computed: {
      userId: {
        get () { return this.$store.state.user.id }
      }
    },
    created () {
        this.fetchCategoriesList()
        this.getDataDict(['news_type'], () => {
            this.$set(this, 'typeDict', this.getDictByClassName('news_type'))
        })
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
            this.dataForm.id = id
            if (this.dataForm.id) {
                this.$http.request(['atnews_info', this.dataForm.id], {}, false, true).then(({data}) => {
                    if (data) {
                        data.categories = this.handleTransCategory(data)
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
        handleTransCategory(data) {
            let categorys = []
            if (data.categories && data.categories.length > 0) {
                let level3 = data.categories.filter(v => { return v.level == 3 })
                if (level3 && level3.length > 0) {
                    level3.forEach(v => {
                        let item = [v.id]
                        let levelItem2 = data.categories.find(c => { return c.level == 2 && c.id == v.parent })
                        if (levelItem2) {
                            item.unshift(levelItem2.id)
                            let levelItem1 = data.categories.find(c => { return c.level == 1 && c.id == levelItem2.parent })
                            if (levelItem1) {
                                item.unshift(levelItem1.id)
                            }
                        }
                        categorys.push(item)
                    })
                }
                let level2 = data.categories.filter(v => { return v.level == 2 })
                if (level2 && level2.length > 0) {
                    level2.forEach(v => {
                        let idx = data.categories.findIndex(c => { return c.level == 3 && c.parent == v.id })
                        if (idx < 0) {
                            let item = [v.id]
                            let levelItem1 = data.categories.find(c => { return c.level == 1 && c.id == v.parent })
                            if (levelItem1) {
                                item.unshift(levelItem1.id)
                            }
                            categorys.push(item)
                        }
                    })
                }
                let level1 = data.categories.filter(v => { return v.level == 1 })
                if (level1 && level1.length > 0) {
                    level1.forEach(v => {
                        let idx = data.categories.findIndex(c => { return c.level == 2 && c.parent == v.id })
                        if (idx < 0) {
                            let item = [v.id]
                            categorys.push(item)
                        }
                    })
                }
            }

            return categorys
        },
        // 获取分类列表
        fetchCategoriesList() {
            let params = {type: 1}
            this.treeLoading = true
            this.$http.request('category_list', params, false, true).then(({data}) => {
                if (data && data.length > 0) {
                    data.forEach(v => {
                        v.parentId = (v.parent&&v.parent.id) ? v.parent.id : 0
                    })
                    this.categoryList = data
                    this.categoryTree = treeDataTranslate(data)
                } else {
                    this.categoryList = []
                    this.categoryTree = []
                }
            }).finally(() => {
                this.$set(this, 'treeLoading', false)
            })
        },
        handleUploadThumb(){
            this.$http.request('upload_thumb', {id: this.dataForm.video.id}, false, true).then(({data}) => {
                console.log(data)
                if (data && data.id) {
                    this.$set(this.dataForm, 'image', data)
                }
            })
        },
        // 上传完成回调-图片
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
        // 上传完成回调-视频
        handleUploadVideoCallback(res, file, fileList) {
            this.$set(this.uploadLoading, 'video', false)
            if (res && res.length > 0) {
                let file = res[0]
                this.$set(this.dataForm, 'video', file)
            }
        },
        // 删除视频
        handleRemoveVideo(file, fileList) {
            this.$set(this.dataForm, 'video', {})
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    let categorys = []
                    if (submitData.categories && submitData.categories.length > 0) {
                        submitData.categories.forEach(v => {
                            categorys = categorys.concat(v);
                        })
                    }
                    if (categorys && categorys.length > 0) {
                        categorys = Array.from(new Set(categorys))
                    }
                    submitData.categories = categorys
                    // if (!submitData.image) {
                    //     this.$message.error('请上传封面图')
                    //     return
                    // }
                    if (submitData.type == 2 && (!submitData.video || !submitData.video.id)) {
                        this.$message.error('请上传视频')
                        return
                    }
                    if (submitData.id) {
                        this.$http.request(['atnews_update', submitData.id], submitData, false, true).then(({data}) => {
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
                        if (!submitData.image || !submitData.image.id) {
                            submitData.image = null
                        }
                        if (!submitData.video || !submitData.video.id) {
                            submitData.video = null
                        }
                        this.$http.request('atnews_save', submitData, false, true).then(({data}) => {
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
            let uri = isPublish ? 'atnews_publish' : 'atnews_unpublish'
            if (!isPublish) {
                this.$confirm(`取消发布该内容会自动将其更改为草稿，确定要将其取消发布?`, '提示', {
                    confirmButtonText: '确定',
                    cancelButtonText: '取消',
                    type: 'warning'
                }).then(() => {
                    this.$http.request([uri, this.dataForm.id], {}, false, true).then(({data}) => {
                        if (data && data.id) {
                            this.$message.success('操作成功')
                            this.handleInit(data.slug)
                        }
                    })
                }).catch(() => {})
            } else {
                this.$http.request([uri, this.dataForm.id], {}, false, true).then(({data}) => {
                    if (data && data.id) {
                        this.$message.success('操作成功')
                        this.handleInit(data.slug)
                    }
                })
            }
        }
    }
}
</script>
<style lang="scss" scoped>

</style>