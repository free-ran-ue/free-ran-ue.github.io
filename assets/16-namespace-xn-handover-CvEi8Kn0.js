import{i as e,l as t,m as n,n as r,o as i,r as a}from"./index-A9mx-xxU.js";import{t as o}from"./free-ran-ue-dc-namespace-CTLuMmFv.js";import{n as s,t as c}from"./free-ran-ue-gNB-add-BJ7w4VTC.js";import{t as l}from"./free-ran-ue-gNBs-07UhgiBj.js";import{t as u}from"./free-ran-ue-gNB-ho-list-DOUGKrbI.js";import{t as d}from"./free-ran-ue-gNB-ho-CbbfhR1c.js";var f=n(),p=`Xn Handover（Namespace）`;function m(){return(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(`h1`,{id:`xn-handover-with-namespace`,children:`Xn Handover（Namespace）`}),(0,f.jsxs)(a,{type:`Note`,children:[(0,f.jsx)(`p`,{children:`Namespace 提供了取代實體機器的另一種選擇。`}),(0,f.jsx)(`p`,{children:`透過 namespace，可以在單一機器上模擬彼此隔離的網路環境，讓 free5GC 與 free-ran-ue 能同時執行，而不需要多台實體裝置。`}),(0,f.jsxs)(`p`,{children:[`namespace 的詳細實作請參考這篇實作文章：`,(0,f.jsx)(r,{href:`https://free5gc.org/blog/20250430/20250430/`,children:`Namespace-Based GTP5G Conflict Resolution for free5GC and PacketRusher`}),`。`]})]}),(0,f.jsx)(a,{type:`Note`,children:(0,f.jsxs)(`p`,{children:[`同一環境也支援透過 AMF 進行的 N2 handover，請參考`,(0,f.jsx)(r,{href:`/doc-user-guide/18-namespace-n2-handover/`,children:`N2 Handover（Namespace）`}),`。`]})}),(0,f.jsx)(i,{id:`architecture-overview`,children:`架構概覽`}),(0,f.jsx)(`p`,{children:`由於 GTP 連接埠與路由表會發生衝突，我們可以為 free5GC/RAN1/RAN2/UE 建立四個 namespace，如此一來就不需要準備實體機器。`}),(0,f.jsxs)(`p`,{children:[`拓樸與`,(0,f.jsx)(r,{href:`/doc-user-guide/09-namespace-dynamic-nrdc/`,children:`Dynamic NR-DC（Namespace）`}),`相同，由 RAN1 取代 Master RAN 的位置，RAN2 取代 Secondary RAN 的位置：`]}),(0,f.jsx)(`p`,{children:(0,f.jsx)(t,{src:o,alt:`free-ran-ue-dc-namespace`})}),(0,f.jsx)(i,{id:`a-prerequisites`,children:`A. 事前準備`}),(0,f.jsxs)(`ul`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`Golang / Node.js / Yarn`}),(0,f.jsx)(e,{lang:`bash`,code:`wget https://dl.google.com/go/go1.26.2.linux-amd64.tar.gz
sudo tar -C /usr/local -zxvf go1.26.2.linux-amd64.tar.gz
mkdir -p ~/go/{bin,pkg,src}
# The following assume that your shell is bash:
echo 'export GOPATH=$HOME/go' >> ~/.bashrc
echo 'export GOROOT=/usr/local/go' >> ~/.bashrc
echo 'export PATH=$PATH:$GOPATH/bin:$GOROOT/bin' >> ~/.bashrc
echo 'export GO111MODULE=auto' >> ~/.bashrc
source ~/.bashrc

curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - 
sudo apt update
sudo apt install -y nodejs
sudo corepack enable`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`gtp5g`}),(0,f.jsx)(e,{lang:`bash`,code:`sudo apt -y update
sudo apt -y install git gcc g++ cmake autoconf libtool pkg-config libmnl-dev libyaml-dev
git clone https://github.com/free5gc/gtp5g
cd gtp5g
make
sudo make install`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`MongoDB`}),(0,f.jsx)(e,{lang:`bash`,code:`sudo apt install -y gnupg curl
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \\
sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl enable mongod --now`})]})]}),(0,f.jsx)(i,{id:`b-namespace-setup`,children:`B. Namespace 設定`}),(0,f.jsxs)(`ol`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`下載並編譯 free-ran-ue`}),(0,f.jsx)(e,{lang:`bash`,code:`git clone https://github.com/free-ran-ue/free-ran-ue.git
cd free-ran-ue
make all`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsxs)(`p`,{children:[`啟動 namespace（於`,(0,f.jsx)(`code`,{children:`free-ran-ue`}),`目錄下）`]}),(0,f.jsx)(e,{lang:`bash`,code:`make ho-ns-up`}),(0,f.jsxs)(`p`,{children:[`使用完畢後，可以使用`,(0,f.jsx)(`code`,{children:`down`}),`指令清除 namespace：`]}),(0,f.jsx)(e,{lang:`bash`,code:`make ho-ns-down`})]})]}),(0,f.jsx)(i,{id:`c-configure-free5gc`,children:`C. 設定 free5GC`}),(0,f.jsxs)(`ol`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`下載並編譯 free5GC`}),(0,f.jsx)(e,{lang:`bash`,code:`git clone -j \`nproc\` --recursive https://github.com/free5gc/free5gc
cd free5gc
make`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`修改 NF 設定：`}),(0,f.jsxs)(`ul`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`~/free5gc/config/amfcfg.yaml`}),(0,f.jsxs)(`p`,{children:[`將`,(0,f.jsx)(`code`,{children:`ngapIpList`}),`的 IP 從`,(0,f.jsx)(`code`,{children:`127.0.0.18`}),`改為`,(0,f.jsx)(`code`,{children:`10.0.1.1`}),`：`]}),(0,f.jsx)(e,{lang:`yaml`,code:`ngapIpList:
  - 10.0.1.1`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`~/free5gc/config/smfcfg.yaml`}),(0,f.jsxs)(`p`,{children:[`將 N3 介面的 endpoints IP 從`,(0,f.jsx)(`code`,{children:`127.0.0.8`}),`改為你的`,(0,f.jsx)(`code`,{children:`10.0.1.1`}),`：`]}),(0,f.jsx)(e,{lang:`yaml`,code:`interfaces:
  - interfaceType: N3
    endpoints:
      - 10.0.1.1`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`~/free5gc/config/upfcfg.yaml`}),(0,f.jsxs)(`p`,{children:[`將 N6 介面位址的 IP 從`,(0,f.jsx)(`code`,{children:`127.0.0.8`}),`改為`,(0,f.jsx)(`code`,{children:`10.0.1.1`}),`：`]}),(0,f.jsx)(e,{lang:`yaml`,code:`gtpu:
  forwarder: gtp5g
  ifList:
    - addr: 10.0.1.1`})]})]})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`確認已啟用 IP Forward`}),(0,f.jsx)(`p`,{children:`若機器曾經重新開機，記得設定你的對外網路介面並執行以下指令：`}),(0,f.jsx)(e,{lang:`bash`,code:`sudo sysctl -w net.ipv4.ip_forward=1
sudo iptables -t nat -A POSTROUTING -o <export network interface> -j MASQUERADE
sudo systemctl stop ufw
sudo iptables -I FORWARD 1 -j ACCEPT`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsxs)(`p`,{children:[`執行 free5GC（於`,(0,f.jsx)(`code`,{children:`free5gc`}),`目錄下）`]}),(0,f.jsx)(e,{lang:`bash`,code:`./run.sh`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsxs)(`p`,{children:[`執行 webconsole 並建立預設用戶（於`,(0,f.jsx)(`code`,{children:`free5gc`}),`目錄下）`]}),(0,f.jsx)(e,{lang:`bash`,code:`cd webconsole
./run.sh`}),(0,f.jsxs)(`p`,{children:[`建立用戶的方式請參考：`,(0,f.jsx)(r,{href:`https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/`,children:`透過 Webconsole 建立用戶`})]})]})]}),(0,f.jsx)(i,{id:`d-start-gnbs`,children:`D. 啟動 gNB`}),(0,f.jsxs)(`p`,{children:[`設定檔`,(0,f.jsx)(`code`,{children:`config/gnb-ho-1.yaml`}),`與`,(0,f.jsx)(`code`,{children:`config/gnb-ho-2.yaml`}),`已依照此環境設定完成，不需要修改設定。`]}),(0,f.jsxs)(`p`,{children:[`設定中沒有設定`,(0,f.jsx)(`code`,{children:`xnDialIp`}),` / `,(0,f.jsx)(`code`,{children:`xnDialPort`}),`。目標 gNB 是在 console 中選擇的，console 會將其 Xn 位址（`,(0,f.jsx)(`code`,{children:`xnListenIp`}),` / `,(0,f.jsx)(`code`,{children:`xnListenPort`}),`）傳給來源 gNB。`]}),(0,f.jsxs)(`ul`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`gNB-ho-1`}),(0,f.jsxs)(`ol`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsxs)(`p`,{children:[`進入 RAN1 namespace（於`,(0,f.jsx)(`code`,{children:`free-ran-ue`}),`目錄下）`]}),(0,f.jsx)(e,{lang:`bash`,code:`make ho-ns-ran1`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`啟動 gNB-ho-1`}),(0,f.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue gnb -c config/gnb-ho-1.yaml`})]})]})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`gNB-ho-2`}),(0,f.jsxs)(`ol`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsxs)(`p`,{children:[`進入 RAN2 namespace（於`,(0,f.jsx)(`code`,{children:`free-ran-ue`}),`目錄下）`]}),(0,f.jsx)(e,{lang:`bash`,code:`make ho-ns-ran2`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`啟動 gNB-ho-2`}),(0,f.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue gnb -c config/gnb-ho-2.yaml`})]})]})]})]}),(0,f.jsx)(i,{id:`e-start-ue`,children:`E. 啟動 UE`}),(0,f.jsxs)(`p`,{children:[`設定檔`,(0,f.jsx)(`code`,{children:`config/ue-ho.yaml`}),`已依照此環境設定完成，不需要修改設定。`]}),(0,f.jsxs)(`ol`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsxs)(`p`,{children:[`進入 UE namespace（於`,(0,f.jsx)(`code`,{children:`free-ran-ue`}),`目錄下）`]}),(0,f.jsx)(e,{lang:`bash`,code:`make ho-ns-ue`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`啟動 UE`}),(0,f.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue ue -c config/ue-ho.yaml`})]})]}),(0,f.jsx)(i,{id:`f-start-console`,children:`F. 啟動 Console`}),(0,f.jsxs)(`ol`,{children:[(0,f.jsx)(`li`,{children:(0,f.jsx)(`p`,{children:`在主機的 namespace 中執行`})}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`啟動 Console`}),(0,f.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue console -c config/console.yaml`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`新增 gNB`}),(0,f.jsxs)(`ul`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`登入 console：`}),(0,f.jsxs)(`ul`,{children:[(0,f.jsxs)(`li`,{children:[`帳號：`,(0,f.jsx)(`code`,{children:`admin`})]}),(0,f.jsxs)(`li`,{children:[`密碼：`,(0,f.jsx)(`code`,{children:`free-ran-ue`})]})]}),(0,f.jsx)(`p`,{children:(0,f.jsx)(t,{src:s,alt:`free-ran-ue-console-login`})})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`新增 gNB-ho-1 與 gNB-ho-2：`}),(0,f.jsxs)(`ul`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`gNB-ho-1`}),(0,f.jsxs)(`ul`,{children:[(0,f.jsxs)(`li`,{children:[`IP 位址：`,(0,f.jsx)(`code`,{children:`10.0.1.2`})]}),(0,f.jsxs)(`li`,{children:[`連接埠：`,(0,f.jsx)(`code`,{children:`40104`})]})]})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`gNB-ho-2`}),(0,f.jsxs)(`ul`,{children:[(0,f.jsxs)(`li`,{children:[`IP 位址：`,(0,f.jsx)(`code`,{children:`10.0.1.3`})]}),(0,f.jsxs)(`li`,{children:[`連接埠：`,(0,f.jsx)(`code`,{children:`40104`})]})]})]})]}),(0,f.jsx)(`p`,{children:(0,f.jsx)(t,{src:c,alt:`free-ran-ue-gNB-add`})})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`確認新增成功：`}),(0,f.jsx)(`p`,{children:(0,f.jsx)(t,{src:l,alt:`free-ran-ue-gNBs`})})]})]})]})]}),(0,f.jsx)(i,{id:`g-icmp-test`,children:`G. ICMP 測試`}),(0,f.jsxs)(`ol`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsxs)(`p`,{children:[`進入 UE namespace（於`,(0,f.jsx)(`code`,{children:`free-ran-ue`}),`目錄下）`]}),(0,f.jsx)(e,{lang:`bash`,code:`make ho-ns-ue`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsxs)(`p`,{children:[`檢查`,(0,f.jsx)(`code`,{children:`ueTun0`}),`介面`]}),(0,f.jsx)(e,{lang:`bash`,code:`ifconfig`}),(0,f.jsx)(`p`,{children:`預期輸出包含：`}),(0,f.jsx)(e,{lang:`bash`,code:`ueTun0: flags=4305<UP,POINTOPOINT,RUNNING,NOARP,MULTICAST>  mtu 1500
        inet 10.60.0.1  netmask 255.255.255.255  destination 10.60.0.1
        inet6 fe80::b1e9:2933:3c64:b981  prefixlen 64  scopeid 0x20<link>
        unspec 00-00-00-00-00-00-00-00-00-00-00-00-00-00-00-00  txqueuelen 500  (UNSPEC)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 3  bytes 144 (144.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`切換前：`}),(0,f.jsxs)(`p`,{children:[`透過 gNB-ho-1 以`,(0,f.jsx)(`code`,{children:`ueTun0`}),`進行 ICMP 測試：`]}),(0,f.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 1.1.1.1 -c 5`}),(0,f.jsx)(`p`,{children:`預期的成功輸出：`}),(0,f.jsx)(e,{lang:`bash`,code:`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.51 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.46 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.27 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=3.97 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.64 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.972/4.371/4.644/0.232 ms`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`使用 console 將 UE 從 gNB-ho-1 切換至 gNB-ho-2：`}),(0,f.jsxs)(`ol`,{children:[(0,f.jsxs)(`li`,{children:[(0,f.jsxs)(`p`,{children:[`進入 gNB-ho-1 的資訊頁面（在 gNB 頁面中點擊其卡片上的`,(0,f.jsx)(`code`,{children:`Open`}),`），UE 會列在 RAN UEs 清單中：`]}),(0,f.jsx)(`p`,{children:(0,f.jsx)(t,{src:u,alt:`free-ran-ue-gNB-ho-list`})})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsxs)(`p`,{children:[`點擊該 UE 的`,(0,f.jsx)(`code`,{children:`Xn`}),`按鈕，選擇 gNB-ho-2 作為目標 gNB，然後點擊`,(0,f.jsx)(`code`,{children:`Handover`}),`：`]}),(0,f.jsx)(`p`,{children:(0,f.jsx)(t,{src:d,alt:`free-ran-ue-gNB-ho`})})]})]})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`切換後：`}),(0,f.jsxs)(`p`,{children:[`透過 gNB-ho-2 以`,(0,f.jsx)(`code`,{children:`ueTun0`}),`進行 ICMP 測試：`]}),(0,f.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 1.1.1.1 -c 5`}),(0,f.jsx)(`p`,{children:`預期的成功輸出：`}),(0,f.jsx)(e,{lang:`bash`,code:`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.51 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.46 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.27 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=3.97 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.64 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.972/4.371/4.644/0.232 ms`})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`使用 console 將 UE 從 gNB-ho-2 切換回 gNB-ho-1：`}),(0,f.jsxs)(`ol`,{children:[(0,f.jsx)(`li`,{children:`進入 gNB-ho-2 的資訊頁面，UE 會列在 RAN UEs 清單中。`}),(0,f.jsxs)(`li`,{children:[`點擊該 UE 的`,(0,f.jsx)(`code`,{children:`Xn`}),`按鈕，選擇 gNB-ho-1 作為目標 gNB，然後點擊`,(0,f.jsx)(`code`,{children:`Handover`}),`。`]})]})]}),(0,f.jsxs)(`li`,{children:[(0,f.jsx)(`p`,{children:`切換回來後：`}),(0,f.jsxs)(`p`,{children:[`透過 gNB-ho-1 以`,(0,f.jsx)(`code`,{children:`ueTun0`}),`進行 ICMP 測試：`]}),(0,f.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 1.1.1.1 -c 5`}),(0,f.jsx)(`p`,{children:`預期的成功輸出：`}),(0,f.jsx)(e,{lang:`bash`,code:`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.51 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.46 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.27 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=3.97 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.64 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.972/4.371/4.644/0.232 ms`})]})]})]})}export{m as default,p as title};