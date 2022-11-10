<template>
	<div ref="home_content" class="mod-home" style="min-height: 500px;">
		<el-row :gutter="10" class="wl-margin-bottom-xs">
	  		<el-col :span="4">
	  			<el-card class="box-card">
					<div class="flex">
		  				<span class="flex-main color-gray">资讯</span>
		  			</div>
		  			<div class="text-30 pointer">{{newsCount||'-'}}</div>
				</el-card>
	  		</el-col>
	  		<el-col :span="4">
	  			<el-card class="box-card">
					<div class="flex">
		  				<span class="flex-main color-gray">贴吧</span>
		  			</div>
		  			<div class="text-30 pointer">{{articleCount||'-'}}</div>
				</el-card>
	  		</el-col>
	  		<el-col :span="4">
	  			<el-card class="box-card">
					<div class="flex">
		  				<span class="flex-main color-gray">专家</span>
		  			</div>
		  			<div class="text-30 pointer">{{professorCount||'-'}}</div>
				</el-card>
	  		</el-col>
	  		<el-col :span="4">
	  			<el-card class="box-card">
					<div class="flex">
		  				<span class="flex-main color-gray">品种</span>
		  			</div>
		  			<div class="text-30 pointer">{{categoryCount||'-'}}</div>
				</el-card>
	  		</el-col>
	  		<el-col :span="4">
	  			<el-card class="box-card">
					<div class="flex">
		  				<span class="flex-main color-gray">评论</span>
		  			</div>
		  			<div class="text-30 pointer">{{consultCount||'-'}}</div>
				</el-card>
	  		</el-col>
	  		<el-col :span="4">
	  			<el-card class="box-card">
					<div class="flex">
		  				<span class="flex-main color-gray">咨询</span>
		  			</div>
		  			<div class="text-30 pointer">{{questionCount||'-'}}</div>
				</el-card>
	  		</el-col>
	  	</el-row>
	  	<el-row :gutter="10" class="wl-margin-bottom-xs">
	  		<el-col :span="16">
			  	<el-card class="box-card" :body-style="{'height': '380px'}">
			  		<div slot="header" class="clearfix">
					    <span>最新</span>
					</div>
			  		<el-tabs tab-position="left">
					    <el-tab-pane v-if="isAuth('news:list')" label="资讯">
					    	<el-table
					            :data="newsList"
					            style="width: 100%;">
					            <el-table-column  prop="id" label="ID" width="80" align="center"></el-table-column>
					            <el-table-column prop="title" align="left" label="标题" :show-overflow-tooltip="true" />
					            <el-table-column prop="description" align="left" label="描述" :show-overflow-tooltip="true" />
					            <el-table-column prop="type" width="80" align="center" label="类型">
					                <template slot-scope="scope">
					                    {{transDict('news_type', scope.row.type)}}
					                </template>
					            </el-table-column>
					            <el-table-column prop="status" header-align="center" align="center" width="100" label="状态">
					                <template slot-scope="scope">
					                    <el-tag v-if="!scope.row.published_at" size="mini" type="warning" effect="dark">待发布</el-tag>
					                    <el-tag v-else size="mini" type="success" effect="dark">已发布</el-tag>
					                </template>
					            </el-table-column>
					            <el-table-column header-align="center" align="center" width="180" label="更新时间">
					                <template slot-scope="scope">
					                    {{handleDateView(scope.row.updated_at)}}
					                </template>
					            </el-table-column>
					            </el-table-column>
					        </el-table>
					        <div class="text-right">
					        	<el-button type="text"  @click="$router.push({name: 'news-list'})">更多<i class="el-icon-arrow-right"></i></el-button>
					        </div>
					    </el-tab-pane>
					    <el-tab-pane v-if="isAuth('article:list')" label="贴吧">
					    	<el-table
					            :data="articleList"
					            style="width: 100%;">
					            <el-table-column  prop="id" label="ID" width="80" align="center"></el-table-column>
					            <el-table-column prop="description" align="left" label="描述" :show-overflow-tooltip="true" />
					            <el-table-column prop="type" width="80" align="center" label="类型">
					                <template slot-scope="scope">
					                    {{transDict('article_type', scope.row.type)}}
					                </template>
					            </el-table-column>
					            <el-table-column prop="state" align="center" width="120" label="状态">
					                <template slot-scope="scope">
					                    <el-tag v-if="scope.row.is_delete" size="mini" type="danger" effect="dark">已删除</el-tag>
					                    <el-tag v-else size="mini" :type="authStatusCls[scope.row.state]" effect="dark">{{transDict('auth_status', scope.row.state)}}</el-tag>
					                </template>
					            </el-table-column>
					            <el-table-column header-align="center" align="center" width="180" label="更新时间">
					                <template slot-scope="scope">
					                    {{handleDateView(scope.row.updated_at)}}
					                </template>
					            </el-table-column>
					            </el-table-column>
					        </el-table>
					        <div class="text-right">
					        	<el-button type="text"  @click="$router.push({name: 'article-list'})">更多<i class="el-icon-arrow-right"></i></el-button>
					        </div>
					    </el-tab-pane>
					    <el-tab-pane v-if="isAuth('professor:list')" label="专家">
					    	<el-table
					            :data="professorList"
					            style="width: 100%;">
					            <el-table-column  prop="id" label="ID" width="80" align="center"></el-table-column>
					            <el-table-column prop="name" align="left" label="专家姓名" width="140" :show-overflow-tooltip="true" />
					            <el-table-column prop="description" align="left" label="专家介绍" :show-overflow-tooltip="true" />
					            <el-table-column prop="phone" align="center" width="140" label="联系电话" />
					            <el-table-column prop="area" align="center" label="服务区域" />
					        </el-table>
					        <div class="text-right">
					        	<el-button type="text"  @click="$router.push({name: 'professor-list'})">更多<i class="el-icon-arrow-right"></i></el-button>
					        </div>
					    </el-tab-pane>
					    <el-tab-pane v-if="isAuth('consult:list')" label="评论">
					    	<el-table
					            :data="consultList"
					            style="width: 100%;">
					            <el-table-column  prop="id" label="ID" width="80" align="center"></el-table-column>
					            <el-table-column prop="content" align="left" label="内容" :show-overflow-tooltip="true">
					                <template slot-scope="scope">
					                    {{scope.row.content}}
					                </template>
					            </el-table-column>
					            <el-table-column prop="status" align="center" label="审核状态" width="120">
					                <template slot-scope="scope">
					                    <el-tag :type="authStatusCls[scope.row.status]" size="mini">{{transDict('auth_status', scope.row.status)}}</el-tag>
					                </template>
					            </el-table-column>
					            <el-table-column prop="status" align="center" label="类型" width="120">
					                <template slot-scope="scope">
					                    <el-tag v-if="scope.row.article&&scope.row.article.id" type="primary" size="mini">文章评论</el-tag>
					                    <el-tag v-else type="success" size="mini">咨询</el-tag>
					                </template>
					            </el-table-column>
					            <el-table-column header-align="center" align="center" width="200" label="创建时间">
					                <template slot-scope="scope">
					                    {{handleDateView(scope.row.created_at)}}
					                </template>
					            </el-table-column>
					        </el-table>
					        <div class="text-right">
					        	<el-button type="text"  @click="$router.push({name: 'consult-list'})">更多<i class="el-icon-arrow-right"></i></el-button>
					        </div>
					    </el-tab-pane>
				  	</el-tabs>
				</el-card>
			</el-col>
			<el-col :span="8">
				<el-card class="box-card" :body-style="{'height': '380px', 'position':'relative'}">
					<div slot="header" class="clearfix">
					    <span>快捷入口</span>
					</div>
					<div class="w-full box-center">
						<el-row :gutter="10" class="wl-margin-bottom-xs">
							<el-col :span="12">
								<div v-if="isAuth('news:edit')" class="text-center pointer" @click="$router.push({name: 'news-add'})">
									<icon-svg name="editor" class="text-36"></icon-svg>
									<div class="">添加资讯</div>
								</div>
							</el-col>
							<el-col :span="12">
								<div v-if="isAuth('professor:edit')" class="text-center pointer" @click="$router.push({name: 'professor-add'})">
									<i class="el-icon-user text-36"></i>
									<div class="">添加专家</div>
								</div>
							</el-col>
						</el-row>
						<el-row :gutter="10" class="wl-margin-bottom-xs wl-margin-top-xl">
							<el-col :span="12">
								<div v-if="isAuth('bulletin:edit')" class="text-center pointer" @click="$router.push({name: 'bulletin-add'})">
									<icon-svg name="tixing" class="text-36"></icon-svg>
									<div class="">添加公告</div>
								</div>
							</el-col>
							<el-col :span="12">&nbsp;</el-col>
						</el-row>
						<el-row :gutter="10" class="wl-margin-bottom-xs wl-margin-top-xl">
							<el-col :span="12">
								<div v-if="isAuth('article:auth')" class="text-center pointer" @click="$router.push({name: 'article-list', params: { state: '0' }})">
									<el-badge :value="aritcleAuditCount" class="item">
										<icon-svg name="editor" class="text-36"></icon-svg>
									</el-badge>
									
									<div class="">待审核贴吧</div>
								</div>
							</el-col>
							<el-col :span="12">
								<div v-if="isAuth('consult:auth')" class="text-center pointer" @click="$router.push({name: 'consult-list', params: { status: '0' }})">
									<el-badge :value="consultAuditCount" class="item">
										<icon-svg name="pinglun" class="text-36"></icon-svg>
									</el-badge>
									
									<div class="">待审核评论</div>
								</div>
							</el-col>
							<el-col :span="12">&nbsp;</el-col>
						</el-row>
					</div>
				</el-card>
			</el-col>
		</el-row>
		<!-- <div class="box-center">
			<div class="text-center text-h1 wl-margin-top-sm color-info">助农小程序管理平台</div>
		</div> -->
	</div>
</template>

<script>
	import { base } from '@/mixins/base'
    import elementResizeDetectorMaker from 'element-resize-detector'
	export default {
		mixins: [ base ],
	    components: { },
	    data () {
	      	return {
            	newsList: [],
            	newsCount: 0,
            	articleList: [],
            	articleCount: 0,
            	aritcleAuditCount: 0,
            	categoryList: [],
            	categoryCount: 0,
            	professorList: [],
            	professorCount: 0,
            	consultList: [],
            	consultCount: 0,
            	consultAuditCount: 0,
            	questionCount: 0
	      	}
	    },
        mounted () {
            this.erd = elementResizeDetectorMaker()
        },
	    created () {
	        this.getDataDict(['news_type', 'article_type', 'auth_status'], () => {})
	    },
	    activated () {
            this.mainContent = this.$refs.home_content
            this.handleFetchStat()
	    },
	    methods: {
	    	handleFetchStat() {
	    		this.handleFetchNews()
	    		this.handleFetchArticle()
	    		this.handleFetchProfessor()
	    		this.handleFetchConsult()
	    		this.handleFetchCategory()
	    	},
	    	handleFetchNews() {
	    		let params = {_start: 0, _limit: 6, _publicationState: 'preview', _sort: 'updated_at:DESC' }
	            this.$http.request('atnews_list', params, false, true).then(({data}) => {
	                if (data && data.length > 0) {
	                	this.$set(this, 'newsList', data)
	                } else {
	                	this.$set(this, 'newsList', [])
	                }
	            })
	            this.handleFetchCount('atnews_count', params, (count) => {
	                // this.$set(this, 'newsCount', count)
            		this.jumpNumber('newsCount', 0, count)
	            })
	    	},
	    	handleFetchArticle() {
	    		let params = {_start: 0, _limit: 6,  _sort: 'updated_at:DESC' }
	            this.$http.request('articles_list', params, false, true).then(({data}) => {
	                if (data && data.length > 0) {
	                	this.$set(this, 'articleList', data)
	                } else {
	                	this.$set(this, 'articleList', [])
	                }
	            })
	            this.handleFetchCount('articles_count', params, (count) => {
	                // this.$set(this, 'articleCount', count)
            		this.jumpNumber('articleCount', 0, count)
	                
	            })
	            // 咨询
	            params['professor_null'] = false
	            this.handleFetchCount('articles_count', params, (count) => {
	                // this.$set(this, 'questionCount', count)
            		this.jumpNumber('questionCount', 0, count)
	            })
	            // 待审核

	            delete params['professor_null']
	            params['state'] = 0
	            this.handleFetchCount('articles_count', params, (count) => {
	                this.$set(this, 'aritcleAuditCount', count)
	            })
	    	},
	    	handleFetchProfessor() {
	    		let params = {_start: 0, _limit: 6,  _sort: 'updated_at:DESC' }
	            this.$http.request('professors_list', params, false, true).then(({data}) => {
	                if (data && data.length > 0) {
	                	this.$set(this, 'professorList', data)
	                } else {
	                	this.$set(this, 'professorList', [])
	                }
	            })
	            this.handleFetchCount('professors_count', params, (count) => {
	                // this.$set(this, 'professorCount', count)
            		this.jumpNumber('professorCount', 0, count)
	            })
	    	},
	    	handleFetchConsult() {
	    		let params = {_start: 0, _limit: 6, article_null: false, _sort: 'created_at:DESC' }
	            this.$http.request('consults_list', params, false, true).then(({data}) => {
	                if (data && data.length > 0) {
	                	this.$set(this, 'consultList', data)
	                } else {
	                	this.$set(this, 'consultList', [])
	                }
	            })
	            this.handleFetchCount('consults_count', params, (count) => {
	                // this.$set(this, 'consultCount', count)
            		this.jumpNumber('consultCount', 0, count)
	                params['status'] = 0
		            this.handleFetchCount('consults_count', params, (count) => {
		                this.$set(this, 'consultAuditCount', count)
		            })
	            })
	    	},
	    	handleFetchCategory() {
	    		let params = {_start: 0, _limit: 6, _sort: 'updated_at:DESC' }
	            this.handleFetchCount('category_count', params, (count) => {
	                // this.$set(this, 'categoryCount', count)
            		this.jumpNumber('categoryCount', 0, count)
	            })
	    	}			
	    }
	}
</script>

<style lang="scss" scoped>
	.mod-home {
		line-height: 1.5;
	}
	.rank-view {
		.flex-main { min-height: 100%;}
		.box-card { height: 100%;}
	}
	.top-list {
		padding: 8px 0;
		cursor: pointer;
		&-header {
			font-size: 14px;
		    font-weight: bold;
		    margin-bottom: 10px;
		}
		.sort {
			width: 20px;height: 20px;line-height: 20px;text-align: center;border-radius: 50%;background-color: #F5F5F5;margin-right: 20px;
			&.active { background-color: #354557;color: #ffffff;}
		}
		.tag {
			margin: 0 10px;
		}
		.count {
			min-width: 50px;text-align: right;
		}
	}
</style>
