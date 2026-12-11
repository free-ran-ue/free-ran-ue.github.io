import{i as e,l as t,m as n,n as r,o as i,r as a}from"./index-A9mx-xxU.js";import{t as o}from"./free-ran-ue-dc-namespace-CTLuMmFv.js";var s=n(),c=`Static NR-DC（Namespace）`;function l(){return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)(`h1`,{id:`static-nr-dc-with-namespace`,children:`Static NR-DC（Namespace）`}),(0,s.jsxs)(a,{type:`Note`,children:[(0,s.jsx)(`p`,{children:`Namespace 提供了使用實體機器以外的另一種選擇。`}),(0,s.jsx)(`p`,{children:`透過 namespace，可以在單一機器上模擬彼此隔離的網路環境，不需要多台實體裝置就能同時執行 free5GC 與 free-ran-ue。`}),(0,s.jsxs)(`p`,{children:[`namespace 的詳細實作方式，請參考這篇實作文章：`,(0,s.jsx)(r,{href:`https://free5gc.org/blog/20250430/20250430/`,children:`Namespace-Based GTP5G Conflict Resolution for free5GC and PacketRusher`}),`。`]})]}),(0,s.jsx)(i,{id:`architecture-overview`,children:`架構概覽`}),(0,s.jsx)(`p`,{children:`由於 GTP 埠與路由表會產生衝突，我們可以分別為 free5GC／Master RAN／Secondary RAN／UE 建立四個 namespace，如此一來就不需要準備實體機器。`}),(0,s.jsx)(`p`,{children:`這四個 namespace 的部署方式如下：`}),(0,s.jsx)(`p`,{children:(0,s.jsx)(t,{src:o,alt:`free-ran-ue-dc-namespace`})}),(0,s.jsx)(i,{id:`a-prerequisites`,children:`A. 事前準備`}),(0,s.jsxs)(`ul`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`Golang`}),(0,s.jsx)(e,{lang:`bash`,code:`wget https://dl.google.com/go/go1.26.2.linux-amd64.tar.gz
sudo tar -C /usr/local -zxvf go1.26.2.linux-amd64.tar.gz
mkdir -p ~/go/{bin,pkg,src}
# The following assume that your shell is bash:
echo 'export GOPATH=$HOME/go' >> ~/.bashrc
echo 'export GOROOT=/usr/local/go' >> ~/.bashrc
echo 'export PATH=$PATH:$GOPATH/bin:$GOROOT/bin' >> ~/.bashrc
echo 'export GO111MODULE=auto' >> ~/.bashrc
source ~/.bashrc`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`gtp5g`}),(0,s.jsx)(e,{lang:`bash`,code:`sudo apt -y update
sudo apt -y install git gcc g++ cmake autoconf libtool pkg-config libmnl-dev libyaml-dev
git clone https://github.com/free5gc/gtp5g
cd gtp5g
make
sudo make install`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`MongoDB`}),(0,s.jsx)(e,{lang:`bash`,code:`sudo apt install -y gnupg curl
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \\
sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl enable mongod --now`})]})]}),(0,s.jsx)(i,{id:`b-namespace-setup`,children:`B. Namespace 設定`}),(0,s.jsxs)(`ol`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`下載並編譯 free-ran-ue`}),(0,s.jsx)(e,{lang:`bash`,code:`git clone https://github.com/free-ran-ue/free-ran-ue.git
cd free-ran-ue
make`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`建立 namespace（於 `,(0,s.jsx)(`code`,{children:`free-ran-ue`}),` 目錄下）`]}),(0,s.jsx)(e,{lang:`bash`,code:`make dc-ns-up`}),(0,s.jsxs)(`p`,{children:[`使用完畢後，可以用 `,(0,s.jsx)(`code`,{children:`down`}),` 指令清除 namespace：`]}),(0,s.jsx)(e,{lang:`bash`,code:`make dc-ns-down`})]})]}),(0,s.jsx)(i,{id:`c-configure-free5gc`,children:`C. 設定 free5GC`}),(0,s.jsxs)(`ol`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`下載並編譯 free5GC`}),(0,s.jsx)(e,{lang:`bash`,code:`git clone -j \`nproc\` --recursive https://github.com/free5gc/free5gc
cd free5gc
make`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`修改 NF 設定：`}),(0,s.jsxs)(`ul`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`~/free5gc/config/amfcfg.yaml`}),(0,s.jsxs)(`p`,{children:[`將 `,(0,s.jsx)(`code`,{children:`ngapIpList`}),` 的 IP 從 `,(0,s.jsx)(`code`,{children:`127.0.0.18`}),` 改為 `,(0,s.jsx)(`code`,{children:`10.0.1.1`}),`：`]}),(0,s.jsx)(e,{lang:`yaml`,code:`ngapIpList:
  - 10.0.1.1`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`~/free5gc/config/smfcfg.yaml`}),(0,s.jsxs)(`p`,{children:[`將 N3 介面的 endpoints IP 從 `,(0,s.jsx)(`code`,{children:`127.0.0.8`}),` 改為 `,(0,s.jsx)(`code`,{children:`10.0.1.1`}),`：`]}),(0,s.jsx)(e,{lang:`yaml`,code:`interfaces:
  - interfaceType: N3
    endpoints:
      - 10.0.1.1`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`~/free5gc/config/upfcfg.yaml`}),(0,s.jsxs)(`p`,{children:[`將 N6 介面的位址 IP 從 `,(0,s.jsx)(`code`,{children:`127.0.0.8`}),` 改為 `,(0,s.jsx)(`code`,{children:`10.0.1.1`}),`：`]}),(0,s.jsx)(e,{lang:`yaml`,code:`gtpu:
  forwarder: gtp5g
  ifList:
    - addr: 10.0.1.1`})]})]})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`確認已啟用 IP Forward`}),(0,s.jsx)(`p`,{children:`如果你重新開機過，記得將下列指令中的網路介面設為你的對外網路介面後執行：`}),(0,s.jsx)(e,{lang:`bash`,code:`sudo sysctl -w net.ipv4.ip_forward=1
sudo iptables -t nat -A POSTROUTING -o <export network interface> -j MASQUERADE
sudo systemctl stop ufw
sudo iptables -I FORWARD 1 -j ACCEPT`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`執行 free5GC（於 `,(0,s.jsx)(`code`,{children:`free5gc`}),` 目錄下）`]}),(0,s.jsx)(e,{lang:`bash`,code:`./run.sh`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`執行 webconsole 並以預設值建立用戶（於 `,(0,s.jsx)(`code`,{children:`free5gc`}),` 目錄下）`]}),(0,s.jsx)(e,{lang:`bash`,code:`cd webconsole
./run.sh`}),(0,s.jsxs)(`p`,{children:[`建立用戶的方式請參考：`,(0,s.jsx)(r,{href:`https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/`,children:`透過 Webconsole 建立用戶`})]}),(0,s.jsxs)(`p`,{children:[`請確認 network slice 底下有一條 flow rule（例如 `,(0,s.jsx)(`code`,{children:`1.1.1.1/32`}),`）。在 NR-DC 中，該 flow 會被移至 secondary gNB。`]})]})]}),(0,s.jsx)(i,{id:`d-start-gnbs`,children:`D. 啟動 gNB`}),(0,s.jsxs)(`p`,{children:[`設定檔 `,(0,s.jsx)(`code`,{children:`config/gnb-dc-static-master.yaml`}),` 與`,` `,(0,s.jsx)(`code`,{children:`config/gnb-dc-static-secondary.yaml`}),` 已預先填入此環境的設定值，不需要再修改。`]}),(0,s.jsxs)(`p`,{children:[`在 Static NR-DC 中，當 UE 建立 PDU Session 時，master gNB 會依照其設定中的 `,(0,s.jsx)(`code`,{children:`xnDialIp`}),` /`,` `,(0,s.jsx)(`code`,{children:`xnDialPort`}),`（`,(0,s.jsx)(`code`,{children:`10.0.1.3:31415`}),`）連線至 secondary gNB。`]}),(0,s.jsxs)(`ul`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`Master-gNB`}),(0,s.jsxs)(`ol`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`進入 Master-RAN namespace（於 `,(0,s.jsx)(`code`,{children:`free-ran-ue`}),` 目錄下）`]}),(0,s.jsx)(e,{lang:`bash`,code:`make dc-ns-mran`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`啟動 Master-gNB`}),(0,s.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue gnb -c config/gnb-dc-static-master.yaml`})]})]})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`Secondary-gNB`}),(0,s.jsxs)(`ol`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`進入 Secondary-RAN namespace（於 `,(0,s.jsx)(`code`,{children:`free-ran-ue`}),` 目錄下）`]}),(0,s.jsx)(e,{lang:`bash`,code:`make dc-ns-sran`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`啟動 Secondary-gNB`}),(0,s.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue gnb -c config/gnb-dc-static-secondary.yaml`})]})]})]})]}),(0,s.jsx)(i,{id:`e-start-ue`,children:`E. 啟動 UE`}),(0,s.jsxs)(`p`,{children:[`設定檔 `,(0,s.jsx)(`code`,{children:`config/ue-dc-static.yaml`}),` 已預先填入此環境的設定值，不需要再修改。`]}),(0,s.jsxs)(`ol`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`進入 UE-namespace（於 `,(0,s.jsx)(`code`,{children:`free-ran-ue`}),` 目錄下）`]}),(0,s.jsx)(e,{lang:`bash`,code:`make dc-ns-ue`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`啟動 UE`}),(0,s.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue ue -c config/ue-dc-static.yaml`})]})]}),(0,s.jsx)(i,{id:`f-icmp-test`,children:`F. ICMP 測試`}),(0,s.jsxs)(`ol`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`進入 UE-namespace（於 `,(0,s.jsx)(`code`,{children:`free-ran-ue`}),` 目錄下）`]}),(0,s.jsx)(e,{lang:`bash`,code:`make dc-ns-ue`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`檢查 `,(0,s.jsx)(`code`,{children:`ueTun0`}),` 介面`]}),(0,s.jsx)(e,{lang:`bash`,code:`ifconfig`}),(0,s.jsx)(`p`,{children:`預期輸出應包含：`}),(0,s.jsx)(e,{lang:`bash`,code:`ueTun0: flags=4305<UP,POINTOPOINT,RUNNING,NOARP,MULTICAST>  mtu 1500
        inet 10.60.0.1  netmask 255.255.255.255  destination 10.60.0.1
        inet6 fe80::b1e9:2933:3c64:b981  prefixlen 64  scopeid 0x20<link>
        unspec 00-00-00-00-00-00-00-00-00-00-00-00-00-00-00-00  txqueuelen 500  (UNSPEC)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 3  bytes 144 (144.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`透過 Master-gNB 進行 `,(0,s.jsx)(`code`,{children:`ping`}),` 測試`]}),(0,s.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 8.8.8.8 -c 5`}),(0,s.jsx)(`p`,{children:`預期的成功輸出：`}),(0,s.jsx)(e,{lang:`bash`,code:`PING 8.8.8.8 (8.8.8.8) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=116 time=3.71 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=116 time=4.08 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=116 time=3.82 ms
64 bytes from 8.8.8.8: icmp_seq=4 ttl=116 time=4.25 ms
64 bytes from 8.8.8.8: icmp_seq=5 ttl=116 time=3.77 ms

--- 8.8.8.8 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4006ms
rtt min/avg/max/mdev = 3.706/3.926/4.252/0.206 ms`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`透過 Secondary-gNB 進行 `,(0,s.jsx)(`code`,{children:`ping`}),` 測試`]}),(0,s.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 1.1.1.1 -c 5`}),(0,s.jsx)(`p`,{children:`預期的成功輸出：`}),(0,s.jsx)(e,{lang:`bash`,code:`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.51 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.46 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.27 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=3.97 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.64 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.972/4.371/4.644/0.232 ms`})]})]}),(0,s.jsx)(`p`,{children:`現在，Master-gNB 與 Secondary-gNB 都已在各自的 namespace 中成功執行，UE 也能透過雙路徑連線正常運作。`})]})}export{l as default,c as title};