import{i as e,l as t,m as n,n as r,o as i,r as a}from"./index-A9mx-xxU.js";import{t as o}from"./free-ran-ue-namespace-Q9UtK-9e.js";var s=n(),c=`free-ran-ue with Namespace`;function l(){return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)(`h1`,{id:`free-ran-ue-with-namespace`,children:`free-ran-ue with Namespace`}),(0,s.jsxs)(a,{type:`Note`,children:[(0,s.jsx)(`p`,{children:`Namespace provides an alternative to using a physical machine.`}),(0,s.jsx)(`p`,{children:`With namespaces, you can simulate isolated network environments on a single machine, making it possible to run both free5GC and free-ran-ue without the need for multiple physical devices.`}),(0,s.jsxs)(`p`,{children:[`For detailed namespace implementation, please refer to this implementation article:`,` `,(0,s.jsx)(r,{href:`https://free5gc.org/blog/20250430/20250430/`,children:`Namespace-Based GTP5G Conflict Resolution for free5GC and PacketRusher`}),`.`]})]}),(0,s.jsx)(i,{id:`architecture-overview`,children:`Architecture Overview`}),(0,s.jsx)(`p`,{children:`Since the network port and routing table will get in conflict, we can set up three namespaces for free5GC/RAN/UE, which means you don't need to bring up real machines.`}),(0,s.jsx)(`p`,{children:`Here is the deployment of these three namespaces:`}),(0,s.jsx)(`p`,{children:(0,s.jsx)(t,{src:o,alt:`free-ran-ue-namespace`})}),(0,s.jsx)(i,{id:`a-prerequisites`,children:`A. Prerequisites`}),(0,s.jsxs)(`ul`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`Golang`}),(0,s.jsx)(e,{lang:`bash`,code:`wget https://dl.google.com/go/go1.26.2.linux-amd64.tar.gz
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
sudo systemctl enable mongod --now`})]})]}),(0,s.jsx)(i,{id:`b-namespace-setup`,children:`B. Namespace Setup`}),(0,s.jsxs)(`ol`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`Clone and build free-ran-ue`}),(0,s.jsx)(e,{lang:`bash`,code:`git clone https://github.com/free-ran-ue/free-ran-ue.git
cd free-ran-ue
make`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`Bring up namespaces (under `,(0,s.jsx)(`code`,{children:`free-ran-ue`}),`)`]}),(0,s.jsx)(e,{lang:`bash`,code:`make ns-up`}),(0,s.jsxs)(`p`,{children:[`After using, there is `,(0,s.jsx)(`code`,{children:`down`}),` command to clean up the namespaces:`]}),(0,s.jsx)(e,{lang:`bash`,code:`make ns-down`})]})]}),(0,s.jsx)(i,{id:`c-configure-free5gc`,children:`C. Configure free5GC`}),(0,s.jsxs)(`ol`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`Clone free5GC and build`}),(0,s.jsx)(e,{lang:`bash`,code:`git clone -j \`nproc\` --recursive https://github.com/free5gc/free5gc
cd free5gc
make`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`Modify NF configuration:`}),(0,s.jsxs)(`ul`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`~/free5gc/config/amfcfg.yaml`}),(0,s.jsxs)(`p`,{children:[`Replace `,(0,s.jsx)(`code`,{children:`ngapIpList`}),` IP from `,(0,s.jsx)(`code`,{children:`127.0.0.18`}),` to `,(0,s.jsx)(`code`,{children:`10.0.1.1`}),`:`]}),(0,s.jsx)(e,{lang:`yaml`,code:`ngapIpList:
  - 10.0.1.1`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`~/free5gc/config/smfcfg.yaml`}),(0,s.jsxs)(`p`,{children:[`Replace N3 interface's endpoints IP from `,(0,s.jsx)(`code`,{children:`127.0.0.8`}),` to your `,(0,s.jsx)(`code`,{children:`10.0.1.1`}),`:`]}),(0,s.jsx)(e,{lang:`yaml`,code:`interfaces:
  - interfaceType: N3
    endpoints:
      - 10.0.1.1`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`~/free5gc/config/upfcfg.yaml`}),(0,s.jsxs)(`p`,{children:[`Replace N6 interface address IP from `,(0,s.jsx)(`code`,{children:`127.0.0.8`}),` to `,(0,s.jsx)(`code`,{children:`10.0.1.1`}),`:`]}),(0,s.jsx)(e,{lang:`yaml`,code:`gtpu:
  forwarder: gtp5g
  ifList:
    - addr: 10.0.1.1`})]})]})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`Check IP Forward is enabled`}),(0,s.jsx)(`p`,{children:`If you have rebooted your machine, remember to run these command with setting your export network interface:`}),(0,s.jsx)(e,{lang:`bash`,code:`sudo sysctl -w net.ipv4.ip_forward=1
sudo iptables -t nat -A POSTROUTING -o <export network interface> -j MASQUERADE
sudo systemctl stop ufw
sudo iptables -I FORWARD 1 -j ACCEPT`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`Run free5GC (under `,(0,s.jsx)(`code`,{children:`free5gc`}),`)`]}),(0,s.jsx)(e,{lang:`bash`,code:`./run.sh`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`Run webconsole and create a subscriber by default (under `,(0,s.jsx)(`code`,{children:`free5gc`}),`)`]}),(0,s.jsx)(e,{lang:`bash`,code:`cd webconsole
./run.sh`}),(0,s.jsxs)(`p`,{children:[`For creating a subscriber, please refer to:`,` `,(0,s.jsx)(r,{href:`https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/`,children:`Create Subscriber via Webconsole`})]})]})]}),(0,s.jsx)(i,{id:`d-start-gnb`,children:`D. Start gNB`}),(0,s.jsxs)(`p`,{children:[`The configuration file `,(0,s.jsx)(`code`,{children:`config/gnb.yaml`}),` has already been set up with the environment values. No need to modify the configuration.`]}),(0,s.jsxs)(`ol`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`Enter the RAN-namespace (under `,(0,s.jsx)(`code`,{children:`free-ran-ue`}),`)`]}),(0,s.jsx)(e,{lang:`bash`,code:`make ns-ran`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`Start gNB`}),(0,s.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue gnb -c config/gnb.yaml`})]})]}),(0,s.jsx)(i,{id:`e-start-ue`,children:`E. Start UE`}),(0,s.jsxs)(`p`,{children:[`The configuration file `,(0,s.jsx)(`code`,{children:`config/ue.yaml`}),` has already been set up with the environment values. No need to modify the configuration.`]}),(0,s.jsxs)(`ol`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`Enter the UE-namespace (under `,(0,s.jsx)(`code`,{children:`free-ran-ue`}),`)`]}),(0,s.jsx)(e,{lang:`bash`,code:`make ns-ue`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsx)(`p`,{children:`Start UE`}),(0,s.jsx)(e,{lang:`bash`,code:`./build/free-ran-ue ue -c config/ue.yaml`})]})]}),(0,s.jsx)(i,{id:`f-icmp-test`,children:`F. ICMP Test`}),(0,s.jsxs)(`ol`,{children:[(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`Enter the UE-namespace (under `,(0,s.jsx)(`code`,{children:`free-ran-ue`}),`)`]}),(0,s.jsx)(e,{lang:`bash`,code:`make ns-ue`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[`Check the `,(0,s.jsx)(`code`,{children:`ueTun0`}),` interface`]}),(0,s.jsx)(e,{lang:`bash`,code:`ifconfig`}),(0,s.jsx)(`p`,{children:`Expected output included:`}),(0,s.jsx)(e,{lang:`bash`,code:`ueTun0: flags=4305<UP,POINTOPOINT,RUNNING,NOARP,MULTICAST>  mtu 1500
        inet 10.60.0.1  netmask 255.255.255.255  destination 10.60.0.1
        inet6 fe80::b1e9:2933:3c64:b981  prefixlen 64  scopeid 0x20<link>
        unspec 00-00-00-00-00-00-00-00-00-00-00-00-00-00-00-00  txqueuelen 500  (UNSPEC)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 3  bytes 144 (144.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0`})]}),(0,s.jsxs)(`li`,{children:[(0,s.jsxs)(`p`,{children:[(0,s.jsx)(`code`,{children:`ping`}),` test`]}),(0,s.jsx)(e,{lang:`bash`,code:`ping -I ueTun0 8.8.8.8 -c 5`}),(0,s.jsx)(`p`,{children:`Expected successful output:`}),(0,s.jsx)(e,{lang:`bash`,code:`PING 8.8.8.8 (8.8.8.8) from 10.60.0.1 ueTun0: 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=116 time=3.99 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=116 time=3.90 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=116 time=3.84 ms
64 bytes from 8.8.8.8: icmp_seq=4 ttl=116 time=4.07 ms
64 bytes from 8.8.8.8: icmp_seq=5 ttl=116 time=3.62 ms

--- 8.8.8.8 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
rtt min/avg/max/mdev = 3.618/3.881/4.067/0.152 ms`})]})]}),(0,s.jsx)(`p`,{children:`Now, both gNB and UE are running successfully in the RAN-namespace and UE-namespace respectively.`})]})}export{l as default,c as title};