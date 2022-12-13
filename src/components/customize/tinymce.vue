<!-- 富文本编辑器 -->
<template>
	<div class="tinymce-editor">
		<editor v-if="!loading" v-model="myValue" :init="init" :disabled="disabled" @onClick="onClick" style="height:100%;" >
		</editor>
		<el-dialog title="媒体库" class="files-dialog" :visible.sync="showDialog" width="60%">
  			<el-checkbox-group v-model="checkList">
				<el-row :gutter="20">
					<el-col :span="6" v-for="item in fileList">
						<div class="sel-img-item">
							<div class="relative">
								<img v-if="item.mime.indexOf('image') > -1" class="sel-img-img pointer" :src="attachmentPath+item.id" @click="handleSelect(item)" />
								<div v-else-if="item.mime.indexOf('video') > -1" class="sel-img-img relative sel-img-noview pointer" @click="handleSelect(item)">
									<video style="width: 100%;height: 100%;" :src="attachmentPath+item.id">your browser does not support the video tag</video>
								</div>
								<div v-else class="sel-img-img relative sel-img-noview pointer" @click="handleSelect(item)">
									<span class="box-center no-desc">无可用预览</span>
								</div>
								<el-checkbox class="sel-img-check" :label="item.id" :value="item.id"></el-checkbox>
							</div>
							<div style="height: 45px;overflow: hidden;">
								<div class="flex flexx-ai-center">
									<span class="flex-main sel-img-title text-ellipsis">{{item.name}}</span><span class="sel-img-tag">{{item.typeCn}}</span>
								</div>
								<div class="sel-img-desc text-ellipsis">
									{{item.extCn}} — 
									<span v-if="item.width||item.height">{{item.width||''}}×{{item.height||''}} — </span>
									{{item.size}}KB
								</div>
							</div>
						</div>
					</el-col>
				</el-row>
		        <el-pagination
		            @size-change="sizeChangeHandle"
		            @current-change="currentChangeHandle"
		            :current-page="queryParams.page"
		            :page-sizes="[12]"
		            :page-size="queryParams.size"
		            :total="totalPage"
		            layout="total, prev, pager, next, jumper">
		        </el-pagination>
			</el-checkbox-group>
			<div class="text-right">
				<el-button class="wl-margin-top-xs w-200" size="small" type="success" @click="handleSetImage">确定</el-button>
			</div>
	    </el-dialog>
	</div>
</template>

<script>
	import tinymce from 'tinymce/tinymce'
	import Editor from "@tinymce/tinymce-vue";
	import 'tinymce/themes/silver/theme'
	import 'tinymce/icons/default'
	import '@/components/tinymce/index.js'
	import '@/components/tinymce/plugins/imagelibrary'

	export default {
		components: {
			Editor
		},
		props: {
			value: {
				type: String,
				required: false
			},
			disabled: {
				type: Boolean,
				default: false
			},
			plugins: {
				type: [String, Array],
    			default: 'print preview importcss searchreplace autolink autosave save directionality visualblocks visualchars fullscreen image link media template code codesample table charmap hr pagebreak nonbreaking anchor toc advlist lists wordcount imagetools imagelibrary textpattern noneditable help charmap quickbars'
			},
			toolbar: {
				type: [String, Array],
				default: 'undo redo | bold italic underline strikethrough | fontselect fontsizeselect formatselect | alignleft aligncenter alignright alignjustify | outdent indent |  numlist bullist | forecolor backcolor removeformat | pagebreak | charmap | insertfile image imagelibrary imagetools media link anchor codesample | a11ycheck ltr rtl | showcomments addcomment | fullscreen code ', // preview
				branding: false
			}
		},
		data() {
			return {
				loader: null,
				attachmentPath: window.SITE_CONFIG.attachmentUrl,
				loading: true,
				showDialog: false,
				checkList: [],
				checkListItems: [],
				fileList: [],
				totalPage: 0,
				queryParams: {
	                page: 1,
	                size: 12
				},
				imageSelector: null,
				imageSelectedCallback: null,
				init: {
					language_url: window.SITE_CONFIG.cdnUrl + "/static/plugins/tinymce/langs/zh_CN.js",
					language: "zh_CN",
					skin_url: window.SITE_CONFIG.cdnUrl + "/static/plugins/tinymce/skins/ui/CUSTOM",
                	content_css: window.SITE_CONFIG.cdnUrl +'/static/plugins/tinymce/skins/content/CUSTOM/content.css',
					plugins: this.plugins,
					toolbar: this.toolbar,
					branding: false, //隐藏品牌标识
					branding: false, //水印
					height: 800,
					menubar: false, // 最上方menu菜单的显示隐藏
					toolbar_drawer: true,
					statusbar: false, // 隐藏编辑器底部的状态栏
					elementpath: false, //禁用下角的当前标签路径
					// CONFIG: Paste
					paste_retain_style_properties: 'all',
					paste_word_valid_elements: '*[*]', //word需要它
					paste_data_images: true, // 粘贴的同时能把内容里的图片自动上传，非常强力的功能
					paste_convert_word_fake_lists: false, // 插入word文档需要该属性
					paste_webkit_styles: 'all',
					paste_merge_formats: true,
					nonbreaking_force_tab: false,
					paste_auto_cleanup_on_paste: false,
					//CONFIG: Font
					fontsize_formats: '12px 14px 16px 18px 20px 24px 26px 28px 30px',
					images_upload_handler: (blobInfo, success, failure) => {
						this.upload(blobInfo, (res)=>{
							if (res && res.length > 0) {
								let item = res[0]
								success(window.SITE_CONFIG['attachmentUrl'] + item.id)
							}
							
						})
					},
					imageSelectorCallback: this.showImageSelector,
					menubar: 'file edit view insert format tools table tc',
					// toolbar_mode: 'sliding',
				},
				myValue: this.value,
			}
		},
		mounted() {
			this.loading = false
			tinymce.init({});

		},
		methods: {
		    showImageSelector(cb){
		    	this.loader = this.$loading({
			         lock: true,
			         text: 'Loading',
			         spinner: 'el-icon-loading',
			         background: 'rgba(0, 0, 0, 0.7)'
			    });
		    	this.handleFetchImage()
		        this.imageSelectedCallback = cb;
		    },
			handleFetchImage() {				
				let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, _sort: 'updated_at:DESC' }
	            this.$http.request('upload_files', params, false, true).then(({data}) => {
	                if (data) {
	                	data.forEach(v => {
	                		v.typeCn = (v.mime.split('/')[0] || '').toUpperCase()
	                		v.extCn = (v.mime.split('/')[1] || '').toUpperCase()
	                	})
	                    this.fileList = data
	                } else {
	                    this.fileList = []
	                }
	            }).finally(() => {
	            	this.loader.close();
	            	this.$set(this, 'showDialog', true)
	            })
	            this.fetchCount(params)
			},
			fetchCount(params) {
				delete params['_start']
		      	delete params['_limit']
		      	this.$http.request('upload_files_count', params, false, true).then(({data}) => {
		          	this.totalPage = (+data||0)
		      	}).catch(() => {
		          	this.totalPage = 0
		      	})
			},
	        // 每页数
	        sizeChangeHandle (val) {
	            this.queryParams.size = val
	            this.handleFetchImage(true)
	        },
	        // 当前页
	        currentChangeHandle (val) {
	            this.queryParams.page = val
	            this.handleFetchImage()
	        },
	        handleSelect(item) {
	        	let idx = this.checkList.findIndex(v => { return v == item.id})
	        	if (idx > -1) {
	        		this.checkList.splice(idx, 1)
	        		this.checkListItems.splice(idx, 1)
	        	} else {
	        		this.checkList.push(item.id)
	        		this.checkListItems.push(item)
	        	}
	        },
			handleSetImage() {
				if (this.checkList.length == 0) {
					return
				}
				let editor = tinymce.editors[0]
				editor.focus();
				this.checkListItems.forEach(v => {
					let elm
					if (v.mime.indexOf('image') > -1) {
						elm = '<img alt="'+v.name+'" height="'+(v.height||200)+'" width="'+(v.width||200)+'" src="'+this.attachmentPath+v.id+'"/>'
					} else if (v.mime.indexOf('video') > -1) {
						elm = '<video src="'+this.attachmentPath+v.id+'" controls="controls">your browser does not support the video tag</video>'
					}
						console.log(elm)
					if (elm) {
						editor.undoManager.transact(function() {
							editor.execCommand('mceInsertContent', false, elm);
						})
					}
				})
				this.checkList = []
				this.checkListItems = []
	           	this.$set(this, 'showDialog', false)
			},
			onClick(e) {
				this.$emit('onClick', e, tinymce)
			},
			//可以添加一些自己的自定义事件，如清空内容
			clear() {
				this.myValue = ''
			},
			upload(blobInfo, fn) {
				let formData = new FormData()
				formData.append('file', blobInfo.blob())
				//这里为自己的上传接口调用方法
				this.$http.upload(blobInfo, (res) => {
					fn(res)
				})
			}
		},
		watch: {
			value(newValue) {
				this.myValue = (newValue == null ? '' : newValue)
			},
			myValue(newValue) {
				if (this.triggerChange) {
					this.$emit('change', newValue)
				} else {
					this.$emit('input', newValue)
				}
			},
		}
	}
</script>

<style lang="scss" scoped>
	.tinymce-editor {
		width: 100%;
		height: 100%;
	}
	.sel-img-item {
		margin-bottom: 20px;
		&>.relative {
			background-color: rgb(51, 55, 64);
		}
		.sel-img-img {
			width: 100%;
			height: 140px;
			object-fit: contain;
		}
		.sel-img-check {
			position: absolute;
			bottom: 0;
			left: 10px;
		}
		.sel-img-title {
			color: rgb(51, 55, 64);
		    font-size: 13px;
		    font-weight: 600;
		    line-height: normal;
		    margin-top: 6px;
		    margin-bottom: 4px;
		    margin-top: 4px;
		    margin-right: 5px;
		}
		.sel-img-tag {
			padding: 0px 5px;
		    margin-top: 6px;
		    height: 14px;
		    background-color: rgb(242, 243, 244);
		    border-radius: 2px;
		    line-height: normal;
		    color: rgb(158, 167, 184);
		    font-size: 11px;
		    font-weight: 600;
		}
		.sel-img-desc {
			margin: 0px;
		    line-height: normal;
		    color: rgb(158, 167, 184);
		    font-size: 11px;
		    font-weight: 400;
		    text-transform: none;
		    white-space: nowrap;
		    overflow: hidden;
		    text-overflow: ellipsis;
		    margin-top: 4px;
		}
		.sel-img-noview {
			background-color: rgb(51, 55, 64);
			.no-desc {
				font-size: 11px;
				color: rgb(158, 167, 184);		
			}
		}
	}
</style>

