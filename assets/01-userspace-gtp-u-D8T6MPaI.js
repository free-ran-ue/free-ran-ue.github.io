import{c as e,d as t,i as n,m as r,n as i,o as a,r as o,s,u as c}from"./index-A9mx-xxU.js";var l=r(),u=`Userspace GTP-U`;function d(){return(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(`h1`,{id:`userspace-gtp-u`,children:`Userspace GTP-U`}),(0,l.jsx)(a,{id:`introduction`,children:(0,l.jsx)(`strong`,{children:`Introduction`})}),(0,l.jsxs)(`p`,{children:[`In current open source RAN and UE simulators, the GTP-U function is usually implemented in kernel space. For example, `,(0,l.jsx)(i,{href:`https://github.com/HewlettPackard/PacketRusher`,children:`PacketRusher`}),` uses the`,` `,(0,l.jsx)(i,{href:`https://github.com/free5gc/gtp5g`,children:`gtp5g`}),` kernel module to handle GTP packet forwarding.`]}),(0,l.jsxs)(`p`,{children:[`However, if we want more flexible control over GTP-U, moving it to user space is a better choice. The goal of this project is to test the dynamic NR-DC feature in`,` `,(0,l.jsx)(i,{href:`https://github.com/free5gc/free5gc`,children:`free5GC`}),`. Although moving GTP-U to user space may incur some performance overhead, it offers greater flexibility for development and testing.`]}),(0,l.jsx)(a,{id:`overview`,children:(0,l.jsx)(`strong`,{children:`Overview`})}),(0,l.jsxs)(`p`,{children:[`Here is an example of the ICMP process, i.e., `,(0,l.jsx)(`code`,{children:`ping`}),`.`]}),(0,l.jsx)(s,{id:`uplink`,children:`Uplink`}),(0,l.jsx)(c,{chart:`graph LR
    UE_Kernel(["<b>UE Kernel</b><br/>ping 8.8.8.8"])
    TUN(["<b>TUN<br/>ueTun0</b>"])
    UE_Sim(["<b>UE Simulator</b>"])
    RAN_Sim(["<b>RAN Simulator</b>"])
    UPF(["<b>UPF</b><br/>UDP 2152"])

    UE_Kernel -.->|"ICMP Packet"| TUN
    TUN -- "User Data" --> UE_Sim
    UE_Sim -- "UDP" --> RAN_Sim
    RAN_Sim -- "Encapsulate GTP-U <br/> with TEID" --> UPF

    classDef kernel fill:#e3f2fd,stroke:#1976d2,stroke-width:2px;
    classDef tun fill:#fffde7,stroke:#fbc02d,stroke-width:2px;
    classDef sim fill:#e8f5e9,stroke:#388e3c,stroke-width:2px;
    classDef ran fill:#f3e5f5,stroke:#8e24aa,stroke-width:2px;
    classDef gtpu fill:#fbe9e7,stroke:#d84315,stroke-width:2px;
    classDef upf fill:#ede7f6,stroke:#5e35b1,stroke-width:2px;

    class UE_Kernel kernel;
    class TUN tun;
    class UE_Sim sim;
    class RAN_Sim ran;
    class GTPU gtpu;
    class UPF upf;`}),(0,l.jsxs)(`ol`,{children:[(0,l.jsx)(`li`,{children:`Create a TUN device in the UE to serve as a virtual network interface for user traffic.`}),(0,l.jsx)(`li`,{children:`The UE reads packets from the TUN device in user space and sends them to the RAN simulator via UDP.`}),(0,l.jsx)(`li`,{children:`The RAN simulator receives the data from the UE and encapsulates the packets as GTP-U packets with the assigned TEID.`}),(0,l.jsx)(`li`,{children:`The RAN simulator sends the encapsulated GTP-U packets to the UPF over UDP (port 2152).`})]}),(0,l.jsx)(s,{id:`downlink`,children:`Downlink`}),(0,l.jsx)(c,{chart:`graph LR
  UPF(["<b>UPF</b><br/>UDP 2152"])
  RAN_Sim(["<b>RAN Simulator</b>"])
  UE_Sim(["<b>UE Simulator</b>"])
  TUN(["<b>TUN<br/>ueTun0</b>"])
  UE_Kernel(["<b>UE Kernel</b><br/>ping reply"])

  UPF -- "GTP-U Packet" --> RAN_Sim
  RAN_Sim -- "Decapsulate GTP-U<br/>with TEID" --> UE_Sim
  UE_Sim -- "User Data" --> TUN
  TUN -.->|"ICMP Reply"| UE_Kernel

  classDef upf fill:#ede7f6,stroke:#5e35b1,stroke-width:2px;
  classDef ran fill:#e3f2fd,stroke:#1976d2,stroke-width:2px;
  classDef sim fill:#e8f5e9,stroke:#388e3c,stroke-width:2px;
  classDef tun fill:#fffde7,stroke:#fbc02d,stroke-width:2px;
  classDef kernel fill:#f3e5f5,stroke:#8e24aa,stroke-width:2px;

  class UPF upf;
  class RAN_Sim ran;
  class UE_Sim sim;
  class TUN tun;
  class UE_Kernel kernel;`}),(0,l.jsxs)(`ol`,{children:[(0,l.jsx)(`li`,{children:`When the UPF has data to send to the UE, it encapsulates the data into a GTP-U packet and sends it via UDP (port 2152) to the RAN simulator.`}),(0,l.jsx)(`li`,{children:`The RAN simulator receives the GTP-U packet, decapsulates it based on the TEID, and forwards the original IP packet to the corresponding UE.`}),(0,l.jsx)(`li`,{children:`The UE simulator receives the packet in user space and writes the raw packet into the TUN device.`}),(0,l.jsx)(`li`,{children:`The UE kernel processes the packet and generates a response (e.g., ping reply).`})]}),(0,l.jsx)(a,{id:`implementation`,children:(0,l.jsx)(`strong`,{children:`Implementation`})}),(0,l.jsx)(`p`,{children:`To describe the implementation, we will separate the infrastructure into UE and RAN components.`}),(0,l.jsx)(o,{type:`Important`,children:(0,l.jsxs)(`p`,{children:[`The connections mentioned here only consider the `,(0,l.jsx)(`strong`,{children:`data plane`}),`.`]})}),(0,l.jsx)(s,{id:`at-ue`,children:`At UE`}),(0,l.jsx)(`p`,{children:`After the PDU session establishment procedure, the UE gets its IP address from the PDU Session Establishment Accept, connects to the RAN data plane, and brings up the TUN device.`}),(0,l.jsx)(e,{id:`connect-to-the-ran-data-plane`,children:`Connect to the RAN data plane`}),(0,l.jsxs)(`p`,{children:[`The UE dials the RAN data plane over UDP and sends an initial packet with its IMSI, so the RAN can bind the UDP address to the UE (`,(0,l.jsx)(`code`,{children:`connectToRanDataPlane`}),` in `,(0,l.jsx)(`code`,{children:`ue/ue.go`}),`):`]}),(0,l.jsx)(n,{lang:`go`,code:`conn, err := util.UdpDialWithOptionalLocalAddress(u.ranDataPlaneIp, u.ranDataPlanePort, u.localDataPlaneIp)
u.ranDataPlaneConn = conn

_, err = u.ranDataPlaneConn.Write([]byte(constant.UE_DATA_PLANE_INITIAL_PACKET + " " + constant.UE_IMSI_PREFIX + u.supi))`}),(0,l.jsxs)(`p`,{children:[`The initial packet is `,(0,l.jsx)(`code`,{children:`initial packet imsi-<SUPI>`}),`. When the master gNB turns NR-DC on with the `,(0,l.jsx)(`code`,{children:`tunnel update`}),` message, the UE also dials the secondary RAN data plane given in the message and sends the same initial packet.`]}),(0,l.jsx)(e,{id:`bring-up-a-network-device-in-kernel-space`,children:`Bring up a network device in kernel space`}),(0,l.jsxs)(`p`,{children:[`This network device will act as an entry point for user traffic from kernel space to user space. We use the `,(0,l.jsx)(i,{href:`https://github.com/songgao/water`,children:`water`}),` library to create and manage TUN devices (`,(0,l.jsx)(`code`,{children:`ue/tun.go`}),`).`]}),(0,l.jsxs)(`ol`,{children:[(0,l.jsxs)(`li`,{children:[(0,l.jsxs)(`p`,{children:[`Using the `,(0,l.jsx)(i,{href:`https://github.com/songgao/water`,children:`water`}),` library to bring up a network device:`]}),(0,l.jsx)(n,{lang:`go`,code:`tunCfg := water.Config{ DeviceType: water.TUN }
tunCfg.Name = ueTunnelDeviceName

tun, err := water.New(tunCfg)`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsx)(`p`,{children:`Set up the device with UE IP:`}),(0,l.jsx)(n,{lang:`go`,code:`cmds := [][]string{
  {"ip", "addr", "add", fmt.Sprintf("%s/32", ip), "dev", ueTunnelDeviceName},
  {"ip", "link", "set", "dev", ueTunnelDeviceName, "up"},
}

for _, cmd := range cmds {
  if err := exec.Command(cmd[0], cmd[1:]...).Run(); err != nil {
    return nil, fmt.Errorf("error bringing up tunnel device: %v", err)
  }
}`})]})]}),(0,l.jsx)(`p`,{children:`When the UE stops, the device is brought down and deleted.`}),(0,l.jsx)(e,{id:`set-up-packet-forwarding-channels`,children:`Set up packet forwarding channels`}),(0,l.jsxs)(`p`,{children:[`Here we will set up two channels to transmit packets between the `,(0,l.jsx)(`strong`,{children:`READER`}),` and`,` `,(0,l.jsx)(`strong`,{children:`TRANSMITTER`}),` (`,(0,l.jsx)(`code`,{children:`setupTunnelDevice`}),` in `,(0,l.jsx)(`code`,{children:`ue/ue.go`}),`).`]}),(0,l.jsxs)(`ol`,{children:[(0,l.jsxs)(`li`,{children:[(0,l.jsx)(`p`,{children:`Uplink (read from tunnel device and send to RAN). IPv6 packets are dropped, and each packet is copied before it is passed to the channel, because the read buffer is reused:`}),(0,l.jsx)(n,{lang:`go`,code:`u.readFromTun = make(chan []byte)
go func() {
  buffer := make([]byte, 4096)
  for {
    n, err := u.ueTunnelDevice.Read(buffer)
    if err != nil {
      return
    }
    if buffer[0]>>4 == 6 {
      continue
    }

    tmp := make([]byte, n)
    copy(tmp, buffer[:n])
    u.readFromTun <- tmp
  }
}()`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsx)(`p`,{children:`Downlink (receive from RAN and write to tunnel device). The reader takes the connection as an argument, so the same function serves the master RAN, the secondary RAN in NR-DC, and the target RAN after handover:`}),(0,l.jsx)(n,{lang:`go`,code:`u.readFromRan = make(chan []byte, 2)
go u.readFromRanDataPlane(u.getRanDataPlaneConn())

func (u *Ue) readFromRanDataPlane(conn net.Conn) {
  buffer := make([]byte, 4096)
  for {
    n, err := conn.Read(buffer)
    if err != nil {
      return
    }

    tmp := make([]byte, n)
    copy(tmp, buffer[:n])
    u.readFromRan <- tmp
  }
}`})]})]}),(0,l.jsx)(e,{id:`data-plane-packet-handler-transmit-packets-between-tun-and-ran`,children:`Data plane packet handler (transmit packets between TUN and RAN)`}),(0,l.jsxs)(`p`,{children:[`Using `,(0,l.jsx)(`code`,{children:`select`}),` statement with for loops to handle bidirectional traffic (`,(0,l.jsx)(`code`,{children:`handleDataPlane`}),` in `,(0,l.jsx)(`code`,{children:`ue/ue.go`}),`). With NR-DC enabled, uplink packets whose destination matches the QoS rule of the PDU session go to the secondary RAN, and the others go to the master RAN.`]}),(0,l.jsx)(n,{lang:`go`,code:`for {
    select {
    case <-ctx.Done():
        return
    case buffer := <-u.readFromTun:
        if !u.isNrdcEnabled() {
            n, err := u.getRanDataPlaneConn().Write(buffer)
        } else if util.IsIpInSpecifiedFlow(buffer, u.nrdc.specifiedFlow) {
            n, err := u.dcRanDataPlaneConn.Write(buffer)
        } else {
            n, err := u.getRanDataPlaneConn().Write(buffer)
        }
    case buffer := <-u.readFromRan:
        n, err := u.ueTunnelDevice.Write(buffer)
    }
}`}),(0,l.jsx)(s,{id:`at-ran`,children:`At RAN`}),(0,l.jsxs)(`p`,{children:[`The RAN keeps three maps to forward the data plane (`,(0,l.jsx)(`code`,{children:`gnb/gnb.go`}),`):`]}),(0,l.jsxs)(t,{children:[(0,l.jsx)(`thead`,{children:(0,l.jsxs)(`tr`,{children:[(0,l.jsx)(`th`,{children:`Map`}),(0,l.jsx)(`th`,{children:`Key`}),(0,l.jsx)(`th`,{children:`Value`}),(0,l.jsx)(`th`,{children:`Usage`})]})}),(0,l.jsxs)(`tbody`,{children:[(0,l.jsxs)(`tr`,{children:[(0,l.jsx)(`td`,{children:(0,l.jsx)(`code`,{children:`dlTeidToUe`})}),(0,l.jsx)(`td`,{children:`DL TEID`}),(0,l.jsxs)(`td`,{children:[(0,l.jsx)(`code`,{children:`*RanUe`}),` / `,(0,l.jsx)(`code`,{children:`*XnUe`})]}),(0,l.jsx)(`td`,{children:`Downlink: find the UE of a GTP packet`})]}),(0,l.jsxs)(`tr`,{children:[(0,l.jsx)(`td`,{children:(0,l.jsx)(`code`,{children:`addressToUe`})}),(0,l.jsx)(`td`,{children:`UE UDP address`}),(0,l.jsxs)(`td`,{children:[(0,l.jsx)(`code`,{children:`*RanUe`}),` / `,(0,l.jsx)(`code`,{children:`*XnUe`})]}),(0,l.jsx)(`td`,{children:`Uplink: find the UE of a UDP packet`})]}),(0,l.jsxs)(`tr`,{children:[(0,l.jsx)(`td`,{children:(0,l.jsx)(`code`,{children:`imsiTodlTeidAndUeType`})}),(0,l.jsx)(`td`,{children:`IMSI`}),(0,l.jsx)(`td`,{children:`DL TEID and UE type`}),(0,l.jsx)(`td`,{children:`Bind the UDP address of the initial packet to the UE`})]})]})]}),(0,l.jsxs)(`p`,{children:[`Both `,(0,l.jsx)(`code`,{children:`RanUe`}),` and `,(0,l.jsx)(`code`,{children:`XnUe`}),` implement the `,(0,l.jsx)(`code`,{children:`Ue`}),` interface (`,(0,l.jsx)(`code`,{children:`gnb/ueInterface.go`}),`), so the forwarding does not care about the UE type:`]}),(0,l.jsx)(n,{lang:`go`,code:`type Ue interface {
    GetIMSI() string
    GetUlTeid() []byte
    GetDlTeid() []byte
    GetDataPlaneAddress() *net.UDPAddr
    SetDataPlaneAddress(*net.UDPAddr)
}`}),(0,l.jsxs)(`p`,{children:[`DL TEIDs are allocated by the `,(0,l.jsx)(`code`,{children:`TeidGenerator`}),` (`,(0,l.jsx)(`code`,{children:`gnb/gtp.go`}),`) from`,` `,(0,l.jsx)(`code`,{children:`00000001`}),` to `,(0,l.jsx)(`code`,{children:`0000ffff`}),`, and released with the UE.`]}),(0,l.jsx)(e,{id:`bind-the-ue-data-plane-address`,children:`Bind the UE data plane address`}),(0,l.jsxs)(`p`,{children:[`When the PDU session of a UE (or an XnUe in NR-DC) is set up, the RAN stores its DL TEID and UE type in `,(0,l.jsx)(`code`,{children:`imsiTodlTeidAndUeType`}),`. When the initial packet arrives, the RAN waits until the IMSI is ready (up to 10 seconds), then stores the UDP address of the UE in the UE and in`,` `,(0,l.jsx)(`code`,{children:`addressToUe`}),` (`,(0,l.jsx)(`code`,{children:`handleUeDataPlaneInitialPacket`}),`).`]}),(0,l.jsx)(e,{id:`uplink-ran-receives-packets-from-ue-and-formats-them-as-gtp-packets-for-sending-to-upf`,children:`Uplink (RAN receives packets from UE and formats them as GTP packets for sending to UPF)`}),(0,l.jsxs)(`ol`,{children:[(0,l.jsxs)(`li`,{children:[(0,l.jsx)(`p`,{children:`RAN continuously reads from the data plane UDP server. The initial packet binds the address, and the other packets are user data:`}),(0,l.jsx)(n,{lang:`go`,code:`func (g *Gnb) startDataPlaneProcessor() {
    buffer := make([]byte, 4096)
    for {
        n, ueAddress, err := g.ranDataPlaneServer.ReadFromUDP(buffer)
        if err != nil {
            if errors.Is(err, net.ErrClosed) {
                return
            }
            continue
        }

        tmp := make([]byte, n)
        copy(tmp, buffer[:n])
        if n > len(constant.UE_DATA_PLANE_INITIAL_PACKET) && string(tmp[:len(constant.UE_DATA_PLANE_INITIAL_PACKET)]) == constant.UE_DATA_PLANE_INITIAL_PACKET {
            go g.handleUeDataPlaneInitialPacket(ueAddress, string(tmp[len(constant.UE_DATA_PLANE_INITIAL_PACKET)+1:n]))
        } else {
            go g.handleUeDataPlanePacket(ueAddress, tmp)
        }
    }
}`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsxs)(`p`,{children:[(0,l.jsx)(`code`,{children:`handleUeDataPlanePacket`}),` finds the UE by `,(0,l.jsx)(`code`,{children:`addressToUe`}),`, and formats a GTP header with the UE's UL TEID in front of the original packet. Then this GTP packet will be written to the gtpChannel for later transmission:`]}),(0,l.jsx)(n,{lang:`go`,code:`gtpHeader := make([]byte, 12)

gtpHeader[0] = 0x32
gtpHeader[1] = 0xff
binary.BigEndian.PutUint16(gtpHeader[2:], uint16(len(packet)+4))
copy(gtpHeader[4:], teid)
gtpHeader[8], gtpHeader[9], gtpHeader[10], gtpHeader[11] = 0x00, 0x00, 0x00, 0x00

gtpPacket := append(gtpHeader, packet...)
gtpChannel <- gtpPacket`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsxs)(`p`,{children:[`RAN reads GTP packets from gtpChannel and sends them to UPF (N3 Connection,`,` `,(0,l.jsx)(`code`,{children:`forwardGtpPacketToN3Conn`}),`):`]}),(0,l.jsx)(n,{lang:`go`,code:`for {
    select {
    case <-ctx.Done():
        return
    case packet := <-gtpChannel:
        n, err := n3Conn.Write(packet)
        if err != nil {
          return
        }
    }
}`})]})]}),(0,l.jsx)(e,{id:`downlink-ran-receives-packets-from-upf-and-removes-their-gtp-header-for-sending-to-ue`,children:`Downlink (RAN receives packets from UPF and removes their GTP header for sending to UE)`}),(0,l.jsxs)(`ol`,{children:[(0,l.jsxs)(`li`,{children:[(0,l.jsxs)(`p`,{children:[`Receive the GTP packet from N3 connection and pass the packet to the forward function (`,(0,l.jsx)(`code`,{children:`receiveGtpPacketFromN3Conn`}),`). Read errors other than a closed connection (e.g. ICMP port unreachable) and packets shorter than the GTP header are dropped:`]}),(0,l.jsx)(n,{lang:`go`,code:`for {
    n, err := n3Conn.Read(buffer)
    if err != nil {
        if errors.Is(err, net.ErrClosed) {
            return
        }
        continue
    }
    if n < 8 {
        continue
    }

    tmp := make([]byte, n)
    copy(tmp, buffer[:n])
    forwardPacketToUe(tmp, ranDataPlaneServer, dlTeidToUe, gnbLogger)
}`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsxs)(`p`,{children:[`Parse the GTP packet and forward to the UE by TEID (from `,(0,l.jsx)(`code`,{children:`dlTeidToUe`}),`):`]}),(0,l.jsx)(n,{lang:`go`,code:`teid, payload, err := parseGtpPacket(gtpPacket)
if err != nil {
    return
}

ue, exists := dlTeidToUe.Load(teid)
if !exists {
    return
}

dataPlaneUe, ok := ue.(Ue)
if !ok {
    return
}

dataPlaneAddress := dataPlaneUe.GetDataPlaneAddress()
if dataPlaneAddress == nil {
    return
}
n, err := ranDataPlaneServer.WriteToUDP(payload, dataPlaneAddress)`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsx)(`p`,{children:`GTP packet parsing function:`}),(0,l.jsx)(n,{lang:`go`,code:`func parseGtpPacket(gtpPacket []byte) (string, []byte, error) {
    basicHeader, headerLength := gtpPacket[:8], 8

    isNextExtensionHeader, isSequenceNumber, isNPDUNumber := false, false, false

    if basicHeader[0]&constant.IS_NEXT_EXTENSION_HEADER != 0 {
        isNextExtensionHeader = true
    }

    if basicHeader[0]&constant.IS_SEQUENCE_NUMBER != 0 {
        isSequenceNumber = true
    }

    if basicHeader[0]&constant.IS_N_PDU_NUMBER != 0 {
        isNPDUNumber = true
    }

    if isNextExtensionHeader || isSequenceNumber || isNPDUNumber {
        headerLength += 3
    }

    if !isNextExtensionHeader {
        return hex.EncodeToString(basicHeader[4:]), gtpPacket[headerLength:], nil
    }

    for {
        switch gtpPacket[headerLength] {
        case constant.NEXT_EXTENSION_HEADER_TYPE_NO_MORE_EXTENSION_HEADERS:
            headerLength += 1
            return hex.EncodeToString(basicHeader[4:]), gtpPacket[headerLength:], nil
        case constant.NEXT_EXTENSION_HEADER_TYPE_PDU_SESSION_CONTAINER:
            extensionHeaderLength := gtpPacket[headerLength+1]
            headerLength += 2 + int(extensionHeaderLength)*constant.NEXT_EXTENSION_HEADER_TYPE_PDU_SESSION_CONTAINER_LENGTH
        default:
            return "", nil, fmt.Errorf("unknown GTP extension header type: %d", gtpPacket[headerLength])
        }
    }
}`})]})]}),(0,l.jsx)(a,{id:`conclusion`,children:(0,l.jsx)(`strong`,{children:`Conclusion`})}),(0,l.jsx)(`p`,{children:`This document presents a comprehensive design for implementing GTP-U functionality in user space, providing greater flexibility for testing and development purposes, particularly for dynamic NR-DC features in free5GC. The implementation separates concerns between UE and RAN components, with clear packet forwarding mechanisms for both uplink and downlink traffic.`}),(0,l.jsx)(`p`,{children:`The key benefits of this approach include:`}),(0,l.jsxs)(`ul`,{children:[(0,l.jsx)(`li`,{children:`Enhanced control over GTP-U packet processing`}),(0,l.jsx)(`li`,{children:`Better debugging and monitoring capabilities`}),(0,l.jsx)(`li`,{children:`Easier integration with test frameworks`}),(0,l.jsx)(`li`,{children:`Flexibility in implementing custom GTP-U behaviors`})]}),(0,l.jsx)(`p`,{children:`While there may be some performance overhead compared to kernel-space implementations, the gained flexibility makes this approach valuable for research and development scenarios.`})]})}export{d as default,u as title};