import{i as e,l as t,m as n,n as r,o as i,r as a}from"./index-A9mx-xxU.js";import{t as o}from"./free-ran-ue-dc-namespace-CTLuMmFv.js";import{n as s,t as c}from"./free-ran-ue-gNB-add-BJ7w4VTC.js";import{t as l}from"./free-ran-ue-gNBs-07UhgiBj.js";import{i as u,n as d,r as f,t as p}from"./free-ran-ue-gNB-xnue-CaFZreXc.js";var m=n(),h=`Dynamic NR-DC with Namespace`;function g(){return(0,m.jsxs)(m.Fragment,{children:[(0,m.jsx)(`h1`,{id:`dynamic-nr-dc-with-namespace`,children:`Dynamic NR-DC with Namespace`}),(0,m.jsxs)(a,{type:`Note`,children:[(0,m.jsx)(`p`,{children:`Namespace provides an alternative to using a physical machine.`}),(0,m.jsx)(`p`,{children:`With namespaces, you can simulate isolated network environments on a single machine, making it possible to run both free5GC and free-ran-ue without the need for multiple physical devices.`}),(0,m.jsxs)(`p`,{children:[`For detailed namespace implementation, please refer to this implementation article:`,` `,(0,m.jsx)(r,{href:`https://free5gc.org/blog/20250430/20250430/`,children:`Namespace-Based GTP5G Conflict Resolution for free5GC and PacketRusher`}),`.`]})]}),(0,m.jsx)(i,{id:`architecture-overview`,children:`Architecture Overview`}),(0,m.jsx)(`p`,{children:`Since the GTP port and the routing table will get in conflict, we can set up four namespaces for free5GC/Master RAN/Secondary RAN/UE, which means you don't need to bring up real machines.`}),(0,m.jsx)(`p`,{children:`Here is the deployment of these four namespaces:`}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:o,alt:`free-ran-ue-dc-namespace`})}),(0,m.jsx)(i,{id:`a-prerequisites`,children:`A. Prerequisites`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Golang / Node.js / Yarn`}),(0,m.jsx)(e,{lang:`bash`,code:`wget https://dl.google.com/go/go1.26.2.linux-amd64.tar.gz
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
sudo systemctl enable mongod --now`})]})]}),(0,m.jsx)(i,{id:`b-namespace-setup`,children:`B. Namespace Setup`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Clone and build free-ran-ue`}),(0,m.jsx)(e,{lang:`bash`,code:`git clone https://github.com/free-ran-ue/free-ran-ue.git
cd free-ran-ue
make all`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`Bring up namespaces (under `,(0,m.jsx)(`code`,{children:`free-ran-ue`}),`)`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-up`}),(0,m.jsxs)(`p`,{children:[`After using, there is `,(0,m.jsx)(`code`,{children:`down`}),` command to clean up the namespaces:`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-down`})]})]}),(0,m.jsx)(i,{id:`c-configure-free5gc`,children:`C. Configure free5GC`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Clone free5GC and build`}),(0,m.jsx)(e,{lang:`bash`,code:`git clone -j \`nproc\` --recursive https://github.com/free5gc/free5gc
cd free5gc
make`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Modify NF configuration:`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`~/free5gc/config/amfcfg.yaml`}),(0,m.jsxs)(`p`,{children:[`Replace `,(0,m.jsx)(`code`,{children:`ngapIpList`}),` IP from `,(0,m.jsx)(`code`,{children:`127.0.0.18`}),` to `,(0,m.jsx)(`code`,{children:`10.0.1.1`}),`:`]}),(0,m.jsx)(e,{lang:`yaml`,code:`ngapIpList:
  - 10.0.1.1`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`~/free5gc/config/smfcfg.yaml`}),(0,m.jsxs)(`p`,{children:[`Replace N3 interface's endpoints IP from `,(0,m.jsx)(`code`,{children:`127.0.0.8`}),` to your `,(0,m.jsx)(`code`,{children:`10.0.1.1`}),`:`]}),(0,m.jsx)(e,{lang:`yaml`,code:`interfaces:
  - interfaceType: N3
    endpoints:
      - 10.0.1.1`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`~/free5gc/config/upfcfg.yaml`}),(0,m.jsxs)(`p`,{children:[`Replace N6 interface address IP from `,(0,m.jsx)(`code`,{children:`127.0.0.8`}),` to `,(0,m.jsx)(`code`,{children:`10.0.1.1`}),`:`]}),(0,m.jsx)(e,{lang:`yaml`,code:`gtpu:
  forwarder: gtp5g
  ifList:
    - addr: 10.0.1.1`})]})]})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Check IP Forward is enabled`}),(0,m.jsx)(`p`,{children:`If you have rebooted your machine, remember to run these command with setting your export network interface:`}),(0,m.jsx)(e,{lang:`bash`,code:`sudo sysctl -w net.ipv4.ip_forward=1
sudo iptables -t nat -A POSTROUTING -o <export network interface> -j MASQUERADE
sudo systemctl stop ufw
sudo iptables -I FORWARD 1 -j ACCEPT`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`Run free5GC (under `,(0,m.jsx)(`code`,{children:`free5gc`}),`)`]}),(0,m.jsx)(e,{lang:`bash`,code:`./run.sh`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`Run webconsole and create a subscriber by default (under `,(0,m.jsx)(`code`,{children:`free5gc`}),`)`]}),(0,m.jsx)(e,{lang:`bash`,code:`cd webconsole
./run.sh`}),(0,m.jsxs)(`p`,{children:[`For creating a subscriber, please refer to:`,` `,(0,m.jsx)(r,{href:`https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/`,children:`Create Subscriber via Webconsole`})]}),(0,m.jsxs)(`p`,{children:[`Make sure there is a flow rule (e.g. `,(0,m.jsx)(`code`,{children:`1.1.1.1/32`}),`) under the network slice.`]})]})]}),(0,m.jsx)(i,{id:`d-start-gnbs`,children:`D. Start gNBs`}),(0,m.jsxs)(`p`,{children:[`The configuration files `,(0,m.jsx)(`code`,{children:`config/gnb-dc-dynamic-master.yaml`}),` and`,` `,(0,m.jsx)(`code`,{children:`config/gnb-dc-dynamic-secondary.yaml`}),` have already been set up with the environment values. No need to modify the configuration.`]}),(0,m.jsxs)(`p`,{children:[`In dynamic NR-DC, no `,(0,m.jsx)(`code`,{children:`xnDialIp`}),` / `,(0,m.jsx)(`code`,{children:`xnDialPort`}),` is configured. The secondary gNB is selected in the console when turning on DC.`]}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Master-gNB`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`Enter the Master-RAN namespace (under `,(0,m.jsx)(`code`,{children:`free-ran-ue`}),`)`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-mran`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Start Master-gNB`}),(0,m.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue gnb -c config/gnb-dc-dynamic-master.yaml`})]})]})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Secondary-gNB`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`Enter the Secondary-RAN namespace (under `,(0,m.jsx)(`code`,{children:`free-ran-ue`}),`)`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-sran`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Start Secondary-gNB`}),(0,m.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue gnb -c config/gnb-dc-dynamic-secondary.yaml`})]})]})]})]}),(0,m.jsx)(i,{id:`e-start-ue`,children:`E. Start UE`}),(0,m.jsxs)(`p`,{children:[`The configuration file `,(0,m.jsx)(`code`,{children:`config/ue-dc-dynamic.yaml`}),` has already been set up with the environment values. No need to modify the configuration.`]}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`Enter the UE-namespace (under `,(0,m.jsx)(`code`,{children:`free-ran-ue`}),`)`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-ue`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Start UE`}),(0,m.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue ue -c config/ue-dc-dynamic.yaml`})]})]}),(0,m.jsx)(i,{id:`f-start-console`,children:`F. Start Console`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsx)(`li`,{children:(0,m.jsx)(`p`,{children:`Run in the host namespace`})}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Start Console`}),(0,m.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue console -c config/console.yaml`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Add gNB`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Sign in the console:`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[`username: `,(0,m.jsx)(`code`,{children:`admin`})]}),(0,m.jsxs)(`li`,{children:[`password: `,(0,m.jsx)(`code`,{children:`free-ran-ue`})]})]}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:s,alt:`free-ran-ue-console-login`})})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Add gNB-master and gNB-secondary:`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`gNB-master`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[`IP Address: `,(0,m.jsx)(`code`,{children:`10.0.1.2`})]}),(0,m.jsxs)(`li`,{children:[`Port: `,(0,m.jsx)(`code`,{children:`40104`})]})]})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`gNB-secondary`}),(0,m.jsxs)(`ul`,{children:[(0,m.jsxs)(`li`,{children:[`IP Address: `,(0,m.jsx)(`code`,{children:`10.0.1.3`})]}),(0,m.jsxs)(`li`,{children:[`Port: `,(0,m.jsx)(`code`,{children:`40104`})]})]})]})]}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:c,alt:`free-ran-ue-gNB-add`})})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Check add success:`}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:l,alt:`free-ran-ue-gNBs`})})]})]})]})]}),(0,m.jsx)(i,{id:`g-icmp-test`,children:`G. ICMP Test`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`Enter the UE-namespace (under `,(0,m.jsx)(`code`,{children:`free-ran-ue`}),`)`]}),(0,m.jsx)(e,{lang:`bash`,code:`make dc-ns-ue`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`Check the `,(0,m.jsx)(`code`,{children:`ueTun0`}),` interface`]}),(0,m.jsx)(e,{lang:`bash`,code:`ifconfig`}),(0,m.jsx)(`p`,{children:`Expected output included:`}),(0,m.jsx)(e,{lang:`bash`,code:`ueTun0: flags=4305<UP,POINTOPOINT,RUNNING,NOARP,MULTICAST>  mtu 1500
        inet 10.60.0.1  netmask 255.255.255.255  destination 10.60.0.1
        inet6 fe80::b1e9:2933:3c64:b981  prefixlen 64  scopeid 0x20<link>
        unspec 00-00-00-00-00-00-00-00-00-00-00-00-00-00-00-00  txqueuelen 500  (UNSPEC)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 3  bytes 144 (144.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Before DC enabled:`}),(0,m.jsxs)(`p`,{children:[`ICMP test with `,(0,m.jsx)(`code`,{children:`ueTun0`}),` via Master-gNB:`]}),(0,m.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 8.8.8.8 -c 5`}),(0,m.jsx)(`p`,{children:`Expected successful output:`}),(0,m.jsx)(e,{lang:`bash`,code:`PING 8.8.8.8 (8.8.8.8) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=116 time=3.71 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=116 time=4.08 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=116 time=3.82 ms
64 bytes from 8.8.8.8: icmp_seq=4 ttl=116 time=4.25 ms
64 bytes from 8.8.8.8: icmp_seq=5 ttl=116 time=3.77 ms

--- 8.8.8.8 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4006ms
rtt min/avg/max/mdev = 3.706/3.926/4.252/0.206 ms`}),(0,m.jsxs)(`p`,{children:[`ICMP test with `,(0,m.jsx)(`code`,{children:`ueTun0`}),` to `,(0,m.jsx)(`code`,{children:`1.1.1.1`}),` (before DC enabled, it also goes via Master-gNB):`]}),(0,m.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 1.1.1.1 -c 5`}),(0,m.jsx)(`p`,{children:`Expected successful output:`}),(0,m.jsx)(e,{lang:`bash`,code:`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.51 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.46 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.27 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=3.97 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.64 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.972/4.371/4.644/0.232 ms`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Use console to start DC:`}),(0,m.jsxs)(`ol`,{children:[(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`Enter gNB-master's information page (click `,(0,m.jsx)(`code`,{children:`Open`}),` on its card in the gNB page), the UE is listed in the RAN UEs list with DC off:`]}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:u,alt:`free-ran-ue-gNB-info-non-dc`})})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsxs)(`p`,{children:[`Turn on the DC switch of the UE, select gNB-secondary as the secondary gNB and click`,` `,(0,m.jsx)(`code`,{children:`Activate DC`}),`:`]}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:f,alt:`free-ran-ue-gNB-dc-select`})})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Check the DC of UE is turned on:`}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:d,alt:`free-ran-ue-gNB-info-dc`})})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`Check the UE is listed in the Xn UEs list of gNB-secondary:`}),(0,m.jsx)(`p`,{children:(0,m.jsx)(t,{src:p,alt:`free-ran-ue-gNB-xnue`})})]})]}),(0,m.jsx)(`p`,{children:`To turn off DC, turn off the DC switch of the UE. No selection is needed.`})]}),(0,m.jsxs)(`li`,{children:[(0,m.jsx)(`p`,{children:`After DC enabled:`}),(0,m.jsxs)(`p`,{children:[`ICMP test with `,(0,m.jsx)(`code`,{children:`ueTun0`}),` via Master-gNB:`]}),(0,m.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 8.8.8.8 -c 5`}),(0,m.jsx)(`p`,{children:`Expected successful output:`}),(0,m.jsx)(e,{lang:`bash`,code:`PING 8.8.8.8 (8.8.8.8) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=116 time=4.12 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=116 time=4.11 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=116 time=3.99 ms
64 bytes from 8.8.8.8: icmp_seq=4 ttl=116 time=3.68 ms
64 bytes from 8.8.8.8: icmp_seq=5 ttl=116 time=3.63 ms

--- 8.8.8.8 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.627/3.905/4.120/0.212 ms`}),(0,m.jsxs)(`p`,{children:[`ICMP test with `,(0,m.jsx)(`code`,{children:`ueTun0`}),` via Secondary-gNB:`]}),(0,m.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 1.1.1.1 -c 5`}),(0,m.jsx)(`p`,{children:`Expected successful output:`}),(0,m.jsx)(e,{lang:`bash`,code:`PING 1.1.1.1 (1.1.1.1) from 10.60.0.2 ueTun0: 56(84) bytes of data.
64 bytes from 1.1.1.1: icmp_seq=1 ttl=49 time=4.80 ms
64 bytes from 1.1.1.1: icmp_seq=2 ttl=49 time=4.43 ms
64 bytes from 1.1.1.1: icmp_seq=3 ttl=49 time=4.42 ms
64 bytes from 1.1.1.1: icmp_seq=4 ttl=49 time=4.21 ms
64 bytes from 1.1.1.1: icmp_seq=5 ttl=49 time=4.78 ms

--- 1.1.1.1 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4006ms
rtt min/avg/max/mdev = 4.210/4.527/4.797/0.225 ms`})]})]})]})}export{g as default,h as title};