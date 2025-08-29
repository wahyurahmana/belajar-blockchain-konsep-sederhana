import { createHmac } from 'node:crypto';

export default class Blockchain {
  constructor(){
    this.secret = 'inisecretuntukhash'
    this.dificultLevel = '0000'
    this.chain = []
    this.currentTransaction = []
  }
  
  initBlok(){
    this.genesisHash = this.hashBlock('genesis_block')
    this.nonce = this.proofOfWork(0, this.genesisHash, [])
    this.appendBlock(this.nonce, this.genesisHash)
  }

  hashBlock(block){
    const blockConvertString = JSON.stringify(block)
    const blockEncode = createHmac('sha256', this.secret).update(blockConvertString).digest('hex')
    return blockEncode
  }

  proofOfWork(index, hashOfPreviousBlock, transaction){
    let nonce = 0
    while(true){
      if (this.validProof(index, hashOfPreviousBlock, transaction, nonce)) {
        break
      }else{
        nonce++
      }
    }
    return nonce
  }
  
  validProof(index, hashOfPreviousBlock, transaction, nonce){
    const content = `${index}${hashOfPreviousBlock}${transaction}${nonce}`
    const contentHash = createHmac('sha256', this.secret).update(content).digest('hex')
    return contentHash.substring(0,4) === this.dificultLevel
  }

  appendBlock(nonce, hashOfPreviousBlock){
    const block = {
      'index': this.chain.length,
      'timestamp' : Date.now(),
      'nonce' : nonce,
      'hashOfPreviousBlock' : hashOfPreviousBlock,
      'transaction': this.currentTransaction
    }
    this.currentTransaction = []
    this.chain.push(block)
    return block
  }

  addTransaction(sender, recipient, amount){
    this.currentTransaction.push({
      'amount' : amount,
      'recipient' : recipient,
      'sender' : sender
    })
    return this.lastBlock()['index'] + 1
  }

  lastBlock(){
    return this.chain[this.chain.length - 1]
  }
}