import{i as e,m as t,n,o as r,r as i}from"./index-A9mx-xxU.js";var a=t(),o=`free-ran-ue`;function s(){return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`h1`,{id:`free-ran-ue`,children:`free-ran-ue`}),(0,a.jsxs)(i,{type:`Caution`,children:[(0,a.jsx)(`p`,{children:`請勿在執行 free5GC 的同一台機器上啟動 UE，否則會導致資料平面轉送失敗。`}),(0,a.jsx)(`p`,{children:`部署方式有兩種選擇：`}),(0,a.jsxs)(`ul`,{children:[(0,a.jsx)(`li`,{children:`使用兩台獨立的機器。`}),(0,a.jsxs)(`li`,{children:[`使用 namespace 隔離。詳情請參考 `,(0,a.jsx)(n,{href:`/doc-user-guide/03-namespace-free-ran-ue/`,children:`Namespace`}),`。`]})]})]}),(0,a.jsx)(r,{id:`a-prerequisites`,children:`A. 事前準備`}),(0,a.jsx)(`ul`,{children:(0,a.jsxs)(`li`,{children:[(0,a.jsx)(`p`,{children:`Golang：`}),(0,a.jsxs)(`ul`,{children:[(0,a.jsx)(`li`,{children:(0,a.jsxs)(`p`,{children:[`free-ran-ue 使用 `,(0,a.jsx)(`code`,{children:`go1.26.2 linux/amd64`}),` 進行編譯、測試與執行`]})}),(0,a.jsxs)(`li`,{children:[(0,a.jsx)(`p`,{children:`若系統尚未安裝 Golang，請執行下列指令：`}),(0,a.jsxs)(`ul`,{children:[(0,a.jsxs)(`li`,{children:[(0,a.jsx)(`p`,{children:`安裝 Golang：`}),(0,a.jsx)(e,{lang:`bash`,code:`wget https://dl.google.com/go/go1.26.2.linux-amd64.tar.gz
sudo tar -C /usr/local -zxvf go1.26.2.linux-amd64.tar.gz
mkdir -p ~/go/{bin,pkg,src}
# The following assume that your shell is bash:
echo 'export GOPATH=$HOME/go' >> ~/.bashrc
echo 'export GOROOT=/usr/local/go' >> ~/.bashrc
echo 'export PATH=$PATH:$GOPATH/bin:$GOROOT/bin' >> ~/.bashrc
echo 'export GO111MODULE=auto' >> ~/.bashrc
source ~/.bashrc`})]}),(0,a.jsxs)(`li`,{children:[(0,a.jsx)(`p`,{children:`確認安裝結果，應該會看到版本資訊：`}),(0,a.jsx)(e,{lang:`bash`,code:`go version`})]})]})]}),(0,a.jsxs)(`li`,{children:[(0,a.jsx)(`p`,{children:`若已安裝其他版本的 Golang，請執行下列指令進行替換：`}),(0,a.jsx)(e,{lang:`bash`,code:`sudo rm -rf /usr/local/go
wget https://dl.google.com/go/go1.26.2.linux-amd64.tar.gz
sudo tar -C /usr/local -zxvf go1.26.2.linux-amd64.tar.gz
source $HOME/.bashrc
go version`})]})]})]})}),(0,a.jsx)(r,{id:`b-clone-and-build-free-ran-ue`,children:`B. 下載與編譯 free-ran-ue`}),(0,a.jsxs)(`ul`,{children:[(0,a.jsxs)(`li`,{children:[(0,a.jsx)(`p`,{children:`下載`}),(0,a.jsx)(e,{lang:`bash`,code:`git clone https://github.com/free-ran-ue/free-ran-ue.git`})]}),(0,a.jsxs)(`li`,{children:[(0,a.jsx)(`p`,{children:`編譯`}),(0,a.jsx)(e,{lang:`bash`,code:`cd free-ran-ue
make`}),(0,a.jsxs)(`p`,{children:[`編譯完成後，會在 `,(0,a.jsx)(`code`,{children:`build`}),` 資料夾中產生一個二進位執行檔。`]})]})]}),(0,a.jsx)(r,{id:`c-start-gnb`,children:`C. 啟動 gNB`}),(0,a.jsxs)(`ul`,{children:[(0,a.jsxs)(`li`,{children:[(0,a.jsx)(`p`,{children:`修改 gNB 的設定檔：`}),(0,a.jsxs)(`p`,{children:[(0,a.jsx)(`code`,{children:`YAML`}),` 設定檔範本位於 `,(0,a.jsx)(`code`,{children:`free-ran-ue/config/gnb.yaml`}),`。`]}),(0,a.jsxs)(`p`,{children:[`請確認設定內容與你的核心網路設定一致。核心網路設定請參考：`,(0,a.jsx)(n,{href:`/doc-user-guide/01-free5gc/`,children:`啟動 free5GC`})]})]}),(0,a.jsxs)(`li`,{children:[(0,a.jsx)(`p`,{children:`啟動 gNB：`}),(0,a.jsxs)(`p`,{children:[`設定好 `,(0,a.jsx)(`code`,{children:`YAML`}),` 檔案後，執行 `,(0,a.jsx)(`code`,{children:`build`}),` 資料夾中的執行檔，並指定設定檔來啟動 gNB：`]}),(0,a.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue gnb -c config/gnb.yaml`})]})]}),(0,a.jsx)(r,{id:`d-start-ue`,children:`D. 啟動 UE`}),(0,a.jsxs)(`ul`,{children:[(0,a.jsxs)(`li`,{children:[(0,a.jsx)(`p`,{children:`修改 UE 的設定檔：`}),(0,a.jsxs)(`p`,{children:[(0,a.jsx)(`code`,{children:`YAML`}),` 設定檔範本位於 `,(0,a.jsx)(`code`,{children:`free-ran-ue/config/ue.yaml`}),`。`]}),(0,a.jsxs)(`p`,{children:[`請確認設定內容與你在 web console 中的設定一致，特別是 `,(0,a.jsx)(`code`,{children:`authenticationSubscription`}),` `,`區段。web console 的設定請參考：`,(0,a.jsx)(n,{href:`https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/`,children:`透過 Webconsole 建立用戶`})]}),(0,a.jsxs)(`p`,{children:[`請留意 `,(0,a.jsx)(`code`,{children:`ueTunnelDevice`}),` 欄位，它將是之後建立的網路介面名稱。`]})]}),(0,a.jsxs)(`li`,{children:[(0,a.jsx)(`p`,{children:`啟動 UE：`}),(0,a.jsxs)(`p`,{children:[`設定好 `,(0,a.jsx)(`code`,{children:`YAML`}),` 檔案後，執行 `,(0,a.jsx)(`code`,{children:`build`}),` 資料夾中的執行檔，並指定設定檔來啟動 UE：`]}),(0,a.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue ue -c config/ue.yaml`})]})]}),(0,a.jsx)(r,{id:`e-icmp-test`,children:`E. ICMP 測試`}),(0,a.jsxs)(`p`,{children:[`UE 啟動後會建立一個網路介面，可使用 `,(0,a.jsx)(`code`,{children:`ifconfig`}),` 查看：`]}),(0,a.jsx)(e,{lang:`bash`,code:`ifconfig`}),(0,a.jsx)(`p`,{children:`預期輸出應包含：`}),(0,a.jsx)(e,{lang:`bash`,code:`ueTun0: flags=4305<UP,POINTOPOINT,RUNNING,NOARP,MULTICAST>  mtu 1500
        inet 10.60.0.1  netmask 255.255.255.255  destination 10.60.0.1
        inet6 fe80::b1e9:2933:3c64:b981  prefixlen 64  scopeid 0x20<link>
        unspec 00-00-00-00-00-00-00-00-00-00-00-00-00-00-00-00  txqueuelen 500  (UNSPEC)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 3  bytes 144 (144.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0`}),(0,a.jsxs)(`p`,{children:[`使用 `,(0,a.jsx)(`code`,{children:`ueTun0`}),` 進行 ICMP 測試：`]}),(0,a.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 8.8.8.8 -c 5`}),(0,a.jsx)(`p`,{children:`預期的成功輸出：`}),(0,a.jsx)(e,{lang:`bash`,code:`PING 8.8.8.8 (8.8.8.8) from 10.60.0.1 ueTun0: 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=116 time=3.99 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=116 time=3.90 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=116 time=3.84 ms
64 bytes from 8.8.8.8: icmp_seq=4 ttl=116 time=4.07 ms
64 bytes from 8.8.8.8: icmp_seq=5 ttl=116 time=3.62 ms

--- 8.8.8.8 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.618/3.881/4.067/0.152 ms`}),(0,a.jsx)(`p`,{children:`現在，gNB 與 UE 都已成功執行。`})]})}export{s as default,o as title};