import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8080/api' })
export const getAccount = (id) => api.get(`/accounts/${id}`).then(r => r.data)
export const getTransactions = (id, page = 0) =>
  api.get(`/accounts/${id}/transactions`, { params: { page, size: 8 } }).then(r => r.data)
export const credit = (id, payload) => api.post(`/accounts/${id}/credit`, payload).then(r => r.data)
export const debit = (id, payload) => api.post(`/accounts/${id}/debit`, payload).then(r => r.data)
