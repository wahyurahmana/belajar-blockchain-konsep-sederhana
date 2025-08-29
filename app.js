import express from 'express'
import Blockchain from './Blockchain.js'
import { createHmac } from 'node:crypto';

const app = express()
app.use(express.json())
app.use(express.urlencoded({extended: true}))
const port = 3333

const node_identifier = createHmac('sha256', 'rahasia').update('wahyu').digest('base64')

const blockchain = new Blockchain
blockchain.initBlok()

app.get('/', (req, res) => {
  res.status(200).json({
    message : 'APLIKASI BLOCKCHAIN SEDERHANA'
  })
})

app.get('/blockchain', (req, res) => {
  res.status(200).json({
    'chain': blockchain.chain,
    'length' : blockchain.chain.length
  })
})

app.get('/mine', (req, res) => {
  blockchain.addTransaction('0', node_identifier, 1)
  const lastBlockHash = blockchain.hashBlock(blockchain.lastBlock())
  const index = blockchain.chain.length
  const nonce = blockchain.proofOfWork(index, lastBlockHash, blockchain.currentTransaction)
  const block = blockchain.appendBlock(nonce, lastBlockHash)
  res.status(200).json({
    'message' : 'Block Baru Telah Ditambahkan (mined)',
    'index': block['index'],
    'hashOfPreviousBlock' : block['hashOfPreviousBlock'],
    'nonce': block['nonce'],
    'transaction': block['transaction']
  })
})

app.post('/transaction', (req, res) => {
  console.log(req.body);
  const {sender, recipient, amount} = req.body
  if(sender && recipient && amount){
    const index = blockchain.addTransaction(sender, recipient, amount)
    res.status(201).json({
      message : `Transaksi Berhasil Ditambahkan ke Blok ${index}`
    })
  }else{
    console.log(req.body)
  }
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
