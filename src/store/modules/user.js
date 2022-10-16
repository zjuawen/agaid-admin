export default {
  namespaced: true,
  state: {
    id: 0,
    name: '',
    role: {},
    roleList: [],
    info: {}
  },
  mutations: {
    updateId (state, id) {
      state.id = id
    },
    updateName (state, name) {
      state.name = name
    },
    updateRole (state, role) {
      state.role = role
    },
    updateRoleList (state, roleList) {
      state.roleList = roleList
    },
    updateUserInfo (state, info) {
      state.info = info
    }
  }
}
