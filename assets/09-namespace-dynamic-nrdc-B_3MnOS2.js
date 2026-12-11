import{i as e,l as t,m as n,n as r,o as i,r as a}from"./index-A9mx-xxU.js";import{t as o}from"./free-ran-ue-dc-namespace-CTLuMmFv.js";import{n as s,t as c}from"./free-ran-ue-gNB-add-BJ7w4VTC.js";import{t as l}from"./free-ran-ue-gNBs-07UhgiBj.js";import{i as u,n as d,r as f,t as p}from"./free-ran-ue-gNB-xnue-CaFZreXc.js";var m=n(),h=`Dynamic NR-DC（Namespace）`;function g(){return(0,m.jsxs)(m.Fragment,{children:[(0,m.jsx)(`h1`,{id:`dynamic-nr-dc-with-namespace`,children:`Dynamic NR-DC（Namespace）`}),(0,m.jsxs)(a,{type:`Note`,children:[(0,m.jsx)(`p`,{children:`Namespace 提供了使用實體機器以外的另一種選擇。`}),(0,m.jsx)(`p`,{children:`透過 namespace，可以在單一機器上模擬彼此隔離的網路環境，不需要多台實體設備就能同時執行 free5GC 與 free-ran-ue。`}),(0,m.jsxs)(`p`,{children:[`namespace 的詳細實作方式，請參考這篇實作文章：`,(0,m.jsx)(r,{href:`https://free5gc.org/blog/20250430/20250430/`,children:`Namespace-Based GTP5G Conflict Resolution for free5GC and PacketRusher`}),`。`]})]}),(0,m.jsx)(i,{id:`architecture-overview`,children:`架構總覽`}),(0,m.jsx)(`p`,{children:`由於 GTP port 與路由表會發生衝突，我們可以為 free5GC/Master RAN/Secondary RAN/UE 建立四個 namespace，如此一來就不需要準備實體機器。`}),(0,m.jsx)(`p`,{children:`以下是這四個 namespace 的部署方式：`}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:o,alt:`free-ran-ue-dc-namespace`})}),(0,m.jsx)(i,{id:`a-prerequisites`,children:`A. 事前準備`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Golang / Node.js / Yarn`}),(0,m.jsx)(e,{lang:`bash`,code:`wget https://dl.google.com/go/go1.26.2.linux-amd64.tar.gz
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
sudo corepack enable`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`gtp5g`}),(0,m.jsx)(e,{lang:`bash`,code:`sudo apt -y update
sudo apt -y install git gcc g++ cmake autoconf libtool pkg-config libmnl-dev libyaml-dev
git clone https://github.com/free5gc/gtp5g
cd gtp5g
make
sudo make install`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`MongoDB`}),(0,m.jsx)(e,{lang:`bash`,code:`sudo apt install -y gnupg curl
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \\
sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl enable mongod --now`})]})]}),(0,m.jsx)(i,{id:`b-namespace-setup`,children:`B. Namespace 設定`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`下載並編譯 free-ran-ue`}),(0,m.jsx)(e,{lang:`bash`,code:`git clone https://github.com/free-ran-ue/free-ran-ue.git
cd free-ran-ue
make all`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`建立 namespace（在 `,(0,m.jsx)(`code`,{children:`free-ran-ue`}),` 目錄下）`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-up`}),(0,m.jsxs)(`p`,{children:[`使用完畢後，可以用 `,(0,m.jsx)(`code`,{children:`down`}),` 指令清除 namespace：`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-down`})]})]}),(0,m.jsx)(i,{id:`c-configure-free5gc`,children:`C. 設定 free5GC`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`下載並編譯 free5GC`}),(0,m.jsx)(e,{lang:`bash`,code:`git clone -j \`nproc\` --recursive https://github.com/free5gc/free5gc
cd free5gc
make`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`修改 NF 設定：`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`~/free5gc/config/amfcfg.yaml`}),(0,m.jsxs)(`p`,{children:[`將 `,(0,m.jsx)(`code`,{children:`ngapIpList`}),` 的 IP 從 `,(0,m.jsx)(`code`,{children:`127.0.0.18`}),` 改為 `,(0,m.jsx)(`code`,{children:`10.0.1.1`}),`：`]}),(0,m.jsx)(e,{lang:`yaml`,code:`ngapIpList:
  - 10.0.1.1`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`~/free5gc/config/smfcfg.yaml`}),(0,m.jsxs)(`p`,{children:[`將 N3 介面的 endpoints IP 從 `,(0,m.jsx)(`code`,{children:`127.0.0.8`}),` 改為 `,(0,m.jsx)(`code`,{children:`10.0.1.1`}),`：`]}),(0,m.jsx)(e,{lang:`yaml`,code:`interfaces:
  - interfaceType: N3
    endpoints:
      - 10.0.1.1`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`~/free5gc/config/upfcfg.yaml`}),(0,m.jsxs)(`p`,{children:[`將 N6 介面的位址 IP 從 `,(0,m.jsx)(`code`,{children:`127.0.0.8`}),` 改為 `,(0,m.jsx)(`code`,{children:`10.0.1.1`}),`：`]}),(0,m.jsx)(e,{lang:`yaml`,code:`gtpu:
  forwarder: gtp5g
  ifList:
    - addr: 10.0.1.1`})]})]})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`確認已啟用 IP Forward`}),(0,m.jsx)(`p`,{children:`如果機器曾經重新開機，請記得設定對外的網路介面並執行以下指令：`}),(0,m.jsx)(e,{lang:`bash`,code:`sudo sysctl -w net.ipv4.ip_forward=1
sudo iptables -t nat -A POSTROUTING -o <export network interface> -j MASQUERADE
sudo systemctl stop ufw
sudo iptables -I FORWARD 1 -j ACCEPT`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`執行 free5GC（在 `,(0,m.jsx)(`code`,{children:`free5gc`}),` 目錄下）`]}),(0,m.jsx)(e,{lang:`bash`,code:`./run.sh`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`執行 webconsole 並建立預設的用戶（在 `,(0,m.jsx)(`code`,{children:`free5gc`}),` 目錄下）`]}),(0,m.jsx)(e,{lang:`bash`,code:`cd webconsole
./run.sh`}),(0,m.jsxs)(`p`,{children:[`建立用戶的方式請參考：`,(0,m.jsx)(r,{href:`https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/`,children:`透過 Webconsole 建立用戶`})]}),(0,m.jsxs)(`p`,{children:[`請確認 network slice 底下有一條 flow rule（例如 `,(0,m.jsx)(`code`,{children:`1.1.1.1/32`}),`）。`]})]})]}),(0,m.jsx)(i,{id:`d-start-gnbs`,children:`D. 啟動 gNB`}),(0,m.jsxs)(`p`,{children:[`設定檔 `,(0,m.jsx)(`code`,{children:`config/gnb-dc-dynamic-master.yaml`}),` 與`,` `,(0,m.jsx)(`code`,{children:`config/gnb-dc-dynamic-secondary.yaml`}),` 已經依照此環境設定好，不需要再修改。`]}),(0,m.jsxs)(`p`,{children:[`在 dynamic NR-DC 中不需設定 `,(0,m.jsx)(`code`,{children:`xnDialIp`}),` / `,(0,m.jsx)(`code`,{children:`xnDialPort`}),`。secondary gNB 是在開啟 DC 時於 console 中選擇。`]}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Master-gNB`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`進入 Master-RAN namespace（在 `,(0,m.jsx)(`code`,{children:`free-ran-ue`}),` 目錄下）`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-mran`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`啟動 Master-gNB`}),(0,m.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue gnb -c config/gnb-dc-dynamic-master.yaml`})]})]})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Secondary-gNB`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`進入 Secondary-RAN namespace（在 `,(0,m.jsx)(`code`,{children:`free-ran-ue`}),` 目錄下）`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-sran`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`啟動 Secondary-gNB`}),(0,m.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue gnb -c config/gnb-dc-dynamic-secondary.yaml`})]})]})]})]}),(0,m.jsx)(i,{id:`e-start-ue`,children:`E. 啟動 UE`}),(0,m.jsxs)(`p`,{children:[`設定檔 `,(0,m.jsx)(`code`,{children:`config/ue-dc-dynamic.yaml`}),` 已經依照此環境設定好，不需要再修改。`]}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`進入 UE-namespace（在 `,(0,m.jsx)(`code`,{children:`free-ran-ue`}),` 目錄下）`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-ue`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`啟動 UE`}),(0,m.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue ue -c config/ue-dc-dynamic.yaml`})]})]}),(0,m.jsx)(i,{id:`f-start-console`,children:`F. 啟動 Console`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsx)(`li`,{children:(0,m.jsx)(`p`,{children:`在 host namespace 中執行`})}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`啟動 Console`}),(0,m.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue console -c config/console.yaml`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`新增 gNB`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`登入 console：`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[`帳號：`,(0,m.jsx)(`code`,{children:`admin`})]}),(0,m.jsxs)(`li`,{children:[`密碼：`,(0,m.jsx)(`code`,{children:`free-ran-ue`})]})]}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:s,alt:`free-ran-ue-console-login`})})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`新增 gNB-master 與 gNB-secondary：`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`gNB-master`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[`IP Address：`,(0,m.jsx)(`code`,{children:`10.0.1.2`})]}),(0,m.jsxs)(`li`,{children:[`Port：`,(0,m.jsx)(`code`,{children:`40104`})]})]})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`gNB-secondary`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[`IP Address：`,(0,m.jsx)(`code`,{children:`10.0.1.3`})]}),(0,m.jsxs)(`li`,{children:[`Port：`,(0,m.jsx)(`code`,{children:`40104`})]})]})]})]}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:c,alt:`free-ran-ue-gNB-add`})})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`確認新增成功：`}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:l,alt:`free-ran-ue-gNBs`})})]})]})]})]}),(0,m.jsx)(i,{id:`g-icmp-test`,children:`G. ICMP 測試`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`進入 UE-namespace（在 `,(0,m.jsx)(`code`,{children:`free-ran-ue`}),` 目錄下）`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-ue`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`確認 `,(0,m.jsx)(`code`,{children:`ueTun0`}),` 介面`]}),(0,m.jsx)(e,{lang:`bash`,code:`ifconfig`}),(0,m.jsx)(`p`,{children:`預期輸出包含：`}),(0,m.jsx)(e,{lang:`bash`,code:`ueTun0: flags=4305<UP,POINTOPOINT,RUNNING,NOARP,MULTICAST>  mtu 1500
        inet 10.60.0.1  netmask 255.255.255.255  destination 10.60.0.1
        inet6 fe80::b1e9:2933:3c64:b981  prefixlen 64  scopeid 0x20<link>
        unspec 00-00-00-00-00-00-00-00-00-00-00-00-00-00-00-00  txqueuelen 500  (UNSPEC)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 3  bytes 144 (144.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`開啟 DC 之前：`}),(0,m.jsxs)(`p`,{children:[`透過 Master-gNB，使用 `,(0,m.jsx)(`code`,{children:`ueTun0`}),` 進行 ICMP 測試：`]}),(0,m.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 8.8.8.8 -c 5`}),(0,m.jsx)(`p`,{children:`預期的成功輸出：`}),(0,m.jsx)(e,{lang:`bash`,code:`PING 8.8.8.8 (8.8.8.8) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=116 time=3.71 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=116 time=4.08 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=116 time=3.82 ms
64 bytes from 8.8.8.8: icmp_seq=4 ttl=116 time=4.25 ms
64 bytes from 8.8.8.8: icmp_seq=5 ttl=116 time=3.77 ms

--- 8.8.8.8 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4006ms
rtt min/avg/max/mdev = 3.706/3.926/4.252/0.206 ms`}),(0,m.jsxs)(`p`,{children:[`使用 `,(0,m.jsx)(`code`,{children:`ueTun0`}),` 對 `,(0,m.jsx)(`code`,{children:`1.1.1.1`}),` 進行 ICMP 測試（開啟 DC 之前，這也會經由 Master-gNB）：`]}),(0,m.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 1.1.1.1 -c 5`}),(0,m.jsx)(`p`,{children:`預期的成功輸出：`}),(0,m.jsx)(e,{lang:`bash`,code:`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.51 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.46 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.27 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=3.97 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.64 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.972/4.371/4.644/0.232 ms`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`使用 console 開啟 DC：`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`進入 gNB-master 的資訊頁面（在 gNB 頁面中點擊其卡片上的 `,(0,m.jsx)(`code`,{children:`Open`}),`），可以看到 UE 列在 RAN UEs 清單中，且 DC 為關閉狀態：`]}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:u,alt:`free-ran-ue-gNB-info-non-dc`})})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`開啟該 UE 的 DC 開關，選擇 gNB-secondary 作為 secondary gNB，然後點擊 `,(0,m.jsx)(`code`,{children:`Activate DC`}),`：`]}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:f,alt:`free-ran-ue-gNB-dc-select`})})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`確認 UE 的 DC 已開啟：`}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:d,alt:`free-ran-ue-gNB-info-dc`})})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`確認 UE 已列在 gNB-secondary 的 Xn UEs 清單中：`}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:p,alt:`free-ran-ue-gNB-xnue`})})]})]}),(0,m.jsx)(`p`,{children:`若要關閉 DC，只要關閉該 UE 的 DC 開關即可，不需要做任何選擇。`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`開啟 DC 之後：`}),(0,m.jsxs)(`p`,{children:[`透過 Master-gNB，使用 `,(0,m.jsx)(`code`,{children:`ueTun0`}),` 進行 ICMP 測試：`]}),(0,m.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 8.8.8.8 -c 5`}),(0,m.jsx)(`p`,{children:`預期的成功輸出：`}),(0,m.jsx)(e,{lang:`bash`,code:`PING 8.8.8.8 (8.8.8.8) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=116 time=4.12 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=116 time=4.11 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=116 time=3.99 ms
64 bytes from 8.8.8.8: icmp_seq=4 ttl=116 time=3.68 ms
64 bytes from 8.8.8.8: icmp_seq=5 ttl=116 time=3.63 ms

--- 8.8.8.8 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.627/3.905/4.120/0.212 ms`}),(0,m.jsxs)(`p`,{children:[`透過 Secondary-gNB，使用 `,(0,m.jsx)(`code`,{children:`ueTun0`}),` 進行 ICMP 測試：`]}),(0,m.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 1.1.1.1 -c 5`}),(0,m.jsx)(`p`,{children:`預期的成功輸出：`}),(0,m.jsx)(e,{lang:`bash`,code:`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.80 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.43 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.42 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=4.21 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.78 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4006ms
rtt min/avg/max/mdev = 4.210/4.527/4.797/0.225 ms`})]})]})]})}export{g as default,h as title};