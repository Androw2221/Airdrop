let userAccount = null
let provider = null
let web3 = null

const connectBtn = document.getElementById("connectWalletBtn")
const walletConnectBtn = document.getElementById("walletConnectBtn")
const payBtn = document.getElementById("payFeeBtn")

const walletAddress = document.getElementById("walletAddress")
const statusMessage = document.getElementById("statusMessage")
const txHash = document.getElementById("txHash")

const addressSection = document.getElementById("addressSection")
const receiveAddress = document.getElementById("receiveAddress")
const submitAddressBtn = document.getElementById("submitAddressBtn")

const claimCounter = document.getElementById("claimCount")
const activityFeed = document.getElementById("activityFeed")

/* your wallet */
const feeWallet = "0x7e3270CCbf5fB733930612178DA91f8614E98997"


/* convert $2 → ETH dynamically */

async function getGasFee(){

const res = await fetch(
"https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd"
)

const data = await res.json()

const ethPrice = data.ethereum.usd

const usd = 2

const ethAmount = usd / ethPrice

return web3.utils.toWei(ethAmount.toString(),"ether")

}


/* connect metamask */

async function connectWallet(){

if(!window.ethereum){
alert("Install MetaMask")
return
}

provider = window.ethereum
web3 = new Web3(provider)

try{

await ethereum.request({
method:"wallet_switchEthereumChain",
params:[{chainId:"0x2105"}]
})

}catch(e){
console.log(e)
}

const accounts = await ethereum.request({
method:"eth_requestAccounts"
})

userAccount = accounts[0]

const shortAddress =
userAccount.slice(0,6)+"..."+userAccount.slice(-4)

walletAddress.textContent = shortAddress
connectBtn.textContent = shortAddress
statusMessage.textContent = "Wallet connected"

}


/* walletconnect */

async function connectWalletConnect(){

const WalletConnectProvider = window.WalletConnectProvider.default

provider = new WalletConnectProvider({
rpc:{8453:"https://mainnet.base.org"}
})

await provider.enable()

web3 = new Web3(provider)

const accounts = await web3.eth.getAccounts()

userAccount = accounts[0]

const shortAddress =
userAccount.slice(0,6)+"..."+userAccount.slice(-4)

walletAddress.textContent = shortAddress
connectBtn.textContent = shortAddress
statusMessage.textContent = "Wallet connected"

}


/* pay fee */

async function payFee(){

if(!userAccount){
alert("Connect wallet first")
return
}

payBtn.disabled = true
payBtn.textContent = "Processing..."

try{

/* dynamic $2 fee */

const value = await getGasFee()

const tx = await ethereum.request({
method:"eth_sendTransaction",
params:[{
from:userAccount,
to:feeWallet,
value:web3.utils.toHex(value)
}]
})

txHash.textContent = tx
statusMessage.textContent = "Payment confirmed"

addressSection.style.display = "block"
payBtn.textContent = "Payment Complete"

/* increase claim counter */

claimCount += 1
claimCounter.textContent = claimCount.toLocaleString()
localStorage.setItem("claimCount", claimCount)

addActivity()

}catch(error){

console.log(error)
statusMessage.textContent = "Payment failed"
payBtn.disabled = false
payBtn.textContent = "Pay Claim Fee"

}

}


/* submit address */

submitAddressBtn.addEventListener("click",()=>{

const address = receiveAddress.value.trim()

if(!web3.utils.isAddress(address)){
alert("Invalid wallet address")
return
}

statusMessage.textContent = "Address submitted successfully"

})


/* countdown */

const campaignEnd = new Date("2026-03-25T23:59:59").getTime()

setInterval(()=>{

const now = new Date().getTime()
const distance = campaignEnd - now

if(distance <= 0){
document.getElementById("countdown").textContent = "Campaign Ended"
return
}

const days = Math.floor(distance / (1000*60*60*24))
const hours = Math.floor((distance % (1000*60*60*24)) / (1000*60*60))
const minutes = Math.floor((distance % (1000*60*60)) / (1000*60))
const seconds = Math.floor((distance % (1000*60)) / 1000)

document.getElementById("countdown").textContent =
days+"d "+hours+"h "+minutes+"m "+seconds+"s"

},1000)


/* persistent + moving claim counter */

let claimCount = parseInt(localStorage.getItem("claimCount")) || 2483

claimCounter.textContent = claimCount.toLocaleString()

setInterval(()=>{

const increase = Math.floor(Math.random()*3) + 1

claimCount += increase

claimCounter.textContent = claimCount.toLocaleString()

localStorage.setItem("claimCount", claimCount)

},4000)


/* fake activity feed */

function randomAddress(){

const chars = "abcdef0123456789"
let addr = "0x"

for(let i=0;i<4;i++){
addr += chars[Math.floor(Math.random()*chars.length)]
}

addr += "..."

for(let i=0;i<3;i++){
addr += chars[Math.floor(Math.random()*chars.length)]
}

return addr

}

function addActivity(){

const item = document.createElement("div")

item.className = "activity-item"

item.innerHTML =
"🟢 <span>"+randomAddress()+"</span> just claimed"

activityFeed.prepend(item)

if(activityFeed.children.length > 6){
activityFeed.removeChild(activityFeed.lastChild)
}

}

setInterval(addActivity,3000)


/* events */

connectBtn.addEventListener("click",connectWallet)

if(walletConnectBtn){
walletConnectBtn.addEventListener("click",connectWalletConnect)
}

payBtn.addEventListener("click",payFee)
