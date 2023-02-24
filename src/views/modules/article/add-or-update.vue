<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" label-position="right" label-width="80px" ref="dataForm" @keyup.enter.native="dataFormSubmit()">
                <el-col :span="16">
                    <el-card>
                        <div slot="header" class="clearfix">
                            <span class="text-bold">帖子信息</span>
                        </div>
                        <!-- <el-form-item label="帖子标题" prop="title">
                            <el-input v-model="dataForm.title" placeholder="标题"></el-input>
                        </el-form-item> -->
                        <el-form-item label="帖子类型" prop="type">
                            <selectStatus v-model="dataForm.type" class="w-full" keyName="article_type" placeholder="帖子类型" />
                        </el-form-item>
                        <el-form-item v-if="dataForm.type==2" label="询问专家" prop="professor">
                            <el-input placeholder="选择专家" v-model="dataForm.professor.name" readonly class="input-with-select">
                                <el-button slot="append" icon="el-icon-search" @click="handleShowSingle"></el-button>
                            </el-input>
                        </el-form-item>
                        <el-form-item label="帖子描述" prop="description">
                            <el-input v-model="dataForm.description" type="textarea" :rows="6" placeholder="描述"></el-input>
                        </el-form-item>
                        <el-form-item label="帖子图片" prop="images">
                            <div slot="label" class="">
                                <span>帖子图片</span>
                            </div>
                            <div class="flex flex-ai-end">
                                <el-upload
                                    v-loading="uploadLoading.image"
                                    element-loading-text="上传中"
                                    class="inline relative flow-hide"
                                    name="files"
                                    accept="image/*"
                                    list-type="picture"
                                    :multiple="true"
                                    :action="uploadAction"
                                    :headers="uploadHeader"
                                    :data="uploadData"
                                    :on-remove="handleRemoveImage"
                                    :on-progress="handleUploadImageProgress"
                                    :on-success="handleUploadImageCallback"
                                    :file-list="dataForm.images">
                                    <el-button size="small" type="primary">点击上传</el-button>
                                    <div slot="tip" class="el-upload__tip">
                                        或从<el-button class="" type="text" @click="handleShowMedia('images', 'image')">媒体库</el-button>选择
                                    </div>
                                    <!-- <i slot="default" class="el-icon-plus"></i>
                                    <div slot="file" slot-scope="{file}" class="w-full h-full video-file-box">
                                        <el-image 
                                            v-if="file.id"
                                            :ref="'file'+file.id"
                                            class="el-upload-list__item-thumbnail"
                                            fit="cover"
                                            :src="attachmentPath + file.id"
                                            :preview-src-list="previewPictures"  />
                                        <span class="el-upload-list__item-actions">
                                            <span class="el-upload-list__item-preview" @click="handlePreview(file)">
                                                <i class="el-icon-zoom-in"></i>
                                            </span>
                                            <span class="el-upload-list__item-delete" @click="handleRemoveImage(file)">
                                                <i class="el-icon-delete"></i>
                                            </span>
                                        </span>
                                    </div> -->
                                </el-upload>
                            </div>
                        </el-form-item>
                        <el-form-item label="帖子视频" prop="videos">
                            <div slot="label" class="">
                                <span>帖子视频</span>
                            </div>
                            <div class="flex flex-ai-end">
                                <el-upload
                                    v-loading="uploadLoading.video"
                                    element-loading-text="上传中"
                                    class="inline relative flow-hide"
                                    name="files"
                                    accept="video/*"
                                    list-type="picture"
                                    :multiple="true"
                                    :action="uploadAction"
                                    :headers="uploadHeader"
                                    :data="uploadData"
                                    :on-remove="handleRemoveVideo"
                                    :on-progress="handleUploadVideoProgress"
                                    :on-success="handleUploadVideoCallback"
                                    :file-list="dataForm.videos">
                                    <el-button size="small" type="primary">点击上传</el-button>
                                    <div slot="tip" class="el-upload__tip">
                                        或从<el-button class="" type="text" @click="handleShowMedia('videos', 'video')">媒体库</el-button>选择
                                    </div>
                                    <template slot="file" slot-scope="{file}" >
                                        <video class="el-upload-list__item-thumbnail" :ref="'file'+file.id" :src="file.url" />
                                        <a class="el-upload-list__item-name">
                                            <i class="el-icon-document"></i>{{file.name}}
                                        </a>
                                        <label class="el-upload-list__item-status-label">
                                            <i class="el-icon-upload-success el-icon-check"></i>
                                        </label>
                                        <i class="el-icon-close" @click="handleRemoveVideo(file)"></i>
                                        <i class="el-icon-close-tip">按 delete 键可删除</i>
                                    </template>
                                    <!-- <i slot="default" class="el-icon-plus"></i>
                                    <div slot="file" slot-scope="{file}" class="w-full h-full video-file-box">
                                        <video class="el-upload-list__item-thumbnail" :ref="'file'+file.id" :src="attachmentPath + file.id" />
                                        <span class="el-upload-list__item-actions">
                                            <span class="el-upload-list__item-preview" @click="handlePreview(file)">
                                                <i class="el-icon-video-play"></i>
                                            </span>
                                            <span class="el-upload-list__item-delete" @click="handleRemoveVideo(file)">
                                                <i class="el-icon-delete"></i>
                                            </span>
                                        </span>
                                    </div> -->
                                </el-upload>
                            </div>
                        </el-form-item>
                    </el-card>
                </el-col>
                <el-col :span="8">
                    <el-card class="wl-margin-bottom-sm">
                        <div class="flex flex-ai-center">
                            <el-button class="flex-main" type="success" @click="dataFormSubmit">保存</el-button>
                        </div>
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
        <media type="multi" :visible.sync="showMedia" :accept.sync="mediaAccept" @select="handleMediaMultiCallback"></media>
        <el-image ref="previewEl" style="z-index: 101;width: 100%; height: 100%;display: none;" :src="previewPath" :preview-src-list="previewPictures"></el-image>
        <SelectSingle ref="selectUser" class="w-full" :visible.sync="showSingleDialog" :config="singleConfig" @select="handleSelectedSingle"></SelectSingle>
    </div>
</template>

<script>
import { getUUID, treeDataTranslate } from '@/utils'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    inject: [ 'tabsCloseCurrentHandle' ],
    components: { },
    data () {
        return {
            loading: true,
            showSingleDialog: false,
            singleConfig: {
                title: '选择专家',
                url: 'professors_list',
                queryConfig: [
                    {title: '专家姓名', key: 'name_contains'},
                    {title: '服务区域', key: 'area_contains'},
                ],
                tableColumn: [
                    {prop: 'image', label: '专家头像', align: 'center', type: 'image'},
                    {prop: 'name', label: '专家姓名', align: 'center'},
                    {prop: 'description', label: '专家介绍', align: 'center', tooltip: true},
                    {prop: 'area', label: '服务区域', align: 'center'},
                    {prop: 'phone', label: '联系电话', align: 'center'}
                ]
            },
            previewPath: '',
            dataForm: {
                id: 0,
                title: '',
                description: '',
                type: '1',
                state: 0,
                images: [],
                videos: [],
                author: {},
                professor: {
                    name: ''
                }
            },
            dataRule: {
                // title: [
                //     { required: true, message: '标题不能为空', trigger: 'blur' }
                // ],
                type: [
                    { required: true, message: '类型不能为空', trigger: 'blur' }
                ],
                description: [
                    { required: true, message: '描述不能为空', trigger: 'blur' }
                ],
                professor: [
                    { required: true, message: '专家不能为空', trigger: 'blur' }
                ]
            }
        }
    },
    computed: {
        userId: {
            get () { return this.$store.state.user.id }
        },
        previewPictures() {
            let items = []
            if (this.dataForm.images && this.dataForm.images.length > 0) {
                items = this.dataForm.images.map(v => { return this.attachmentPath + v.id})
            }
            console.log(items)
            return items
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
            this.dataForm.id = id || 0
            if (this.dataForm.id) {
                this.$http.request(['articles_info', this.dataForm.id], {}, false, true).then(({data}) => {
                    if (data) {
                        data.type = data.type + ''
                        if (!data.professor) {
                            data.professor = {}
                        }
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
        // 选择专家显示
        handleShowSingle() {
            this.showSingleDialog = true
        },
        // 选择专家
        handleSelectedSingle(user) {
            this.$set(this.dataForm, 'professor', user)
        },
        // 媒体库选择
        handleMediaMultiCallback(files) {
            if (!this.dataForm[this.mediaKey]) {
                this.$set(this.dataForm, this.mediaKey, [])
            }
            if (files && files.length > 0) {
                files.forEach(file => {
                    file.url = this.attachmentPath + file.id
                    this.dataForm[this.mediaKey].push(file)
                })
            }
        },
        // 上传完成回调 - 图片
        handleUploadImageCallback(res, file, fileList) {
            this.$set(this.uploadLoading, 'image', false)
            if (!this.dataForm.images) {
                this.$set(this.dataForm, 'images', [])
            }
            if (res && res.length > 0) {
                res.forEach(file => {
                    file.url = this.attachmentPath + file.id
                    this.dataForm.images.push(file)
                })
            }
        },
        // 上传完成回调 - 视频
        handleUploadVideoCallback(res, file, fileList) {
            this.$set(this.uploadLoading, 'video', false)
            if (!this.dataForm.videos) {
                this.$set(this.dataForm, 'videos', [])
            }
            if (res && res.length > 0) {
                res.forEach(file => {
                    file.url = this.attachmentPath + file.id
                    this.dataForm.videos.push(file)
                })
            }
        },
        // 删除图片
        handleRemoveImage(file, fileList) {
            let idx = this.dataForm.images.findIndex(val => {return val.id == file.id })
            if (idx > -1) {
                this.dataForm.images.splice(idx, 1)
            }
        },
        // 删除视频
        handleRemoveVideo(file, fileList) {
            let idx = this.dataForm.videos.findIndex(val => {return val.id == file.id })
            if (idx > -1) {
                this.dataForm.videos.splice(idx, 1)
            }
        },
        // 图片预览
        handlePreview(file) {
            this.$refs['file'+file.id].showViewer = true
            // this.previewPath = this.attachmentPath + file.id
            // this.$refs.previewEl.$el.firstChild.click()
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    if (this.dataForm.type == 2 && (!this.dataForm.professor || !this.dataForm.professor.id)) {
                        this.$message.error('请选择专家')
                        return
                    }
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    if (!submitData.view_count) {
                        submitData.view_count = 0
                    }
                    if (!submitData.up_count) {
                        submitData.up_count = 0
                    }
                    if (!submitData.professor || !submitData.professor.id) {
                        submitData.professor = null
                    }
                    if (submitData.id) {
                        this.$http.request(['articles_update', submitData.id], submitData, false, true).then(({data}) => {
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
                        this.$http.request('articles_save', submitData, false, true).then(({data}) => {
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