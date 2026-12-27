import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Avatar, Box, Button, Chip, CircularProgress, Container, Divider,
  Paper, Stack, TextField, Typography
} from '@mui/material'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded'
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import { credit, debit, getAccount, getTransactions } from './api'

const ACCOUNT_ID = 1
const money = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value ?? 0)

export default function App() {
  const [account, setAccount] = useState(null)
  const [history, setHistory] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 })
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState(null)

  const refresh = useCallback(async (page = 0) => {
    const [a, h] = await Promise.all([getAccount(ACCOUNT_ID), getTransactions(ACCOUNT_ID, page)])
    setAccount(a); setHistory(h)
  }, [])

  useEffect(() => {
    refresh().catch(() => setNotice({ type: 'error', text: 'Could not connect to the API. Is the backend running?' }))
      .finally(() => setLoading(false))
  }, [refresh])

  const submit = async (operation) => {
    const numeric = Number(amount)
    if (!amount || !Number.isFinite(numeric) || numeric <= 0) {
      setNotice({ type: 'error', text: 'Enter an amount greater than zero.' }); return
    }
    if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
      setNotice({ type: 'error', text: 'Use a valid amount with up to two decimal places.' }); return
    }
    setBusy(true); setNotice(null)
    try {
      const payload = { amount: numeric, description: description.trim() || (operation === 'credit' ? 'Wallet credit' : 'Wallet debit') }
      if (operation === 'credit') await credit(ACCOUNT_ID, payload)
      else await debit(ACCOUNT_ID, payload)
      await refresh(0)
      setAmount(''); setDescription('')
      setNotice({ type: 'success', text: `${operation === 'credit' ? 'Credit' : 'Debit'} completed successfully.` })
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.message || 'Transaction failed. Please try again.' })
      await refresh().catch(() => {})
    } finally { setBusy(false) }
  }

  if (loading) return <Box className="center"><CircularProgress /></Box>

  return (
    <Box className="page">
      <Container maxWidth="lg">
        <Box className="topbar">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar sx={{ bgcolor: '#e9edff', color: '#3457d5', width: 44, height: 44 }}><AccountBalanceWalletOutlinedIcon /></Avatar>
            <Box><Typography variant="h6" fontWeight={800}>pocket.</Typography><Typography variant="caption" color="text.secondary">PERSONAL WALLET</Typography></Box>
          </Stack>
          <Chip label="Demo account" color="success" variant="outlined" size="small" />
        </Box>

        <Box className="intro">
          <Typography variant="h4" fontWeight={800} letterSpacing="-1px">Your money, at a glance.</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>Manage your balance and keep track of every transaction.</Typography>
        </Box>

        {notice && <Alert severity={notice.type} onClose={() => setNotice(null)} sx={{ mb: 2 }}>{notice.text}</Alert>}

        <Paper className="balance-card" elevation={0}>
          <Box>
            <Typography color="rgba(255,255,255,.75)" variant="body2">Available balance</Typography>
            <Typography variant="h3" fontWeight={800} sx={{ mt: 1, letterSpacing: '-1.5px' }}>{money(account?.balance)}</Typography>
            <Typography color="rgba(255,255,255,.7)" variant="body2" sx={{ mt: 2 }}>Account · {account?.accountNumber || 'WALLET-1001'}</Typography>
          </Box>
          <Avatar sx={{ bgcolor: 'rgba(255,255,255,.15)', width: 58, height: 58 }}><AccountBalanceWalletOutlinedIcon sx={{ fontSize: 30 }} /></Avatar>
        </Paper>

        <Box className="content-grid">
          <Paper className="panel" elevation={0}>
            <Typography variant="h6" fontWeight={750}>Make a transaction</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Add money to or withdraw from your wallet.</Typography>
            <TextField fullWidth label="Amount (INR)" placeholder="0.00" value={amount}
              onChange={e => setAmount(e.target.value)} type="number" inputProps={{ min: '0.01', step: '0.01' }} />
            <TextField fullWidth label="Description" placeholder="e.g. Monthly savings" value={description}
              onChange={e => setDescription(e.target.value)} sx={{ mt: 2 }} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 2.5 }}>
              <Button fullWidth variant="contained" size="large" startIcon={<ArrowDownwardRoundedIcon />}
                disabled={busy} onClick={() => submit('credit')}>Credit funds</Button>
              <Button fullWidth variant="outlined" size="large" color="inherit" startIcon={<ArrowUpwardRoundedIcon />}
                disabled={busy} onClick={() => submit('debit')}>Debit funds</Button>
            </Stack>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 2 }}>
              Debits are only approved when sufficient funds are available.
            </Typography>
          </Paper>

          <Paper className="panel activity-panel" elevation={0}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Box><Typography variant="h6" fontWeight={750}>Recent activity</Typography><Typography variant="body2" color="text.secondary">Your latest transactions</Typography></Box>
              <Button size="small" startIcon={<RefreshRoundedIcon />} onClick={() => refresh(history.page)}>Refresh</Button>
            </Stack>
            <Divider />
            {history.content.length === 0 ? <Box className="empty"><Typography color="text.secondary">No transactions yet.</Typography></Box> :
              history.content.map(tx => (
                <Box key={tx.id} className="transaction">
                  <Avatar sx={{ bgcolor: tx.type === 'CREDIT' ? '#e7f7ef' : '#fff0ed', color: tx.type === 'CREDIT' ? '#16834b' : '#d4513d', width: 40, height: 40 }}>
                    {tx.type === 'CREDIT' ? <ArrowDownwardRoundedIcon fontSize="small" /> : <ArrowUpwardRoundedIcon fontSize="small" />}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography fontWeight={650} noWrap>{tx.description || `${tx.type} transaction`}</Typography>
                    <Typography variant="caption" color="text.secondary">{new Date(tx.createdAt).toLocaleString()}</Typography>
                  </Box>
                  <Box textAlign="right">
                    <Typography fontWeight={750} color={tx.type === 'CREDIT' ? 'success.main' : 'text.primary'}>
                      {tx.type === 'CREDIT' ? '+' : '−'}{money(tx.amount)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">Balance {money(tx.balanceAfter)}</Typography>
                  </Box>
                </Box>
              ))}
            <Divider />
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 1.5 }}>
              <Typography variant="caption" color="text.secondary">{history.totalElements} transaction(s)</Typography>
              <Stack direction="row" spacing={1}>
                <Button size="small" disabled={history.page <= 0} onClick={() => refresh(history.page - 1)}>Previous</Button>
                <Button size="small" disabled={history.page + 1 >= history.totalPages} onClick={() => refresh(history.page + 1)}>Next</Button>
              </Stack>
            </Stack>
          </Paper>
        </Box>
        <Typography className="footer" variant="caption" color="text.secondary">Secure balance updates · Transaction history · Built with React + Spring Boot</Typography>
      </Container>
    </Box>
  )
}
