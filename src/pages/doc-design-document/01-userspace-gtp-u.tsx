import { A, Callout, CodeBlock, H2, H3, H4, Mermaid, Table } from '@/components/doc'

export const title = 'Userspace GTP-U'

export default function Page() {
  return (
    <>
      <h1 id="userspace-gtp-u">Userspace GTP-U</h1>

      <H2 id="introduction">
        <strong>Introduction</strong>
      </H2>

      <p>
        In current open source RAN and UE simulators, the GTP-U function is usually implemented in kernel
        space. For example, <A href="https://github.com/HewlettPackard/PacketRusher">PacketRusher</A> uses the{' '}
        <A href="https://github.com/free5gc/gtp5g">gtp5g</A> kernel module to handle GTP packet forwarding.
      </p>

      <p>
        However, if we want more flexible control over GTP-U, moving it to user space is a better choice. The
        goal of this project is to test the dynamic NR-DC feature in{' '}
        <A href="https://github.com/free5gc/free5gc">free5GC</A>. Although moving GTP-U to user space may
        incur some performance overhead, it offers greater flexibility for development and testing.
      </p>

      <H2 id="overview">
        <strong>Overview</strong>
      </H2>

      <p>
        Here is an example of the ICMP process, i.e., <code>ping</code>.
      </p>

      <H3 id="uplink">Uplink</H3>

      <Mermaid
        chart={`graph LR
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
    class UPF upf;`}
      />

      <ol>
        <li>Create a TUN device in the UE to serve as a virtual network interface for user traffic.</li>

        <li>
          The UE reads packets from the TUN device in user space and sends them to the RAN simulator via UDP.
        </li>

        <li>
          The RAN simulator receives the data from the UE and encapsulates the packets as GTP-U packets with
          the assigned TEID.
        </li>

        <li>The RAN simulator sends the encapsulated GTP-U packets to the UPF over UDP (port 2152).</li>
      </ol>

      <H3 id="downlink">Downlink</H3>

      <Mermaid
        chart={`graph LR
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
  class UE_Kernel kernel;`}
      />

      <ol>
        <li>
          When the UPF has data to send to the UE, it encapsulates the data into a GTP-U packet and sends it
          via UDP (port 2152) to the RAN simulator.
        </li>

        <li>
          The RAN simulator receives the GTP-U packet, decapsulates it based on the TEID, and forwards the
          original IP packet to the corresponding UE.
        </li>

        <li>
          The UE simulator receives the packet in user space and writes the raw packet into the TUN device.
        </li>

        <li>The UE kernel processes the packet and generates a response (e.g., ping reply).</li>
      </ol>

      <H2 id="implementation">
        <strong>Implementation</strong>
      </H2>

      <p>To describe the implementation, we will separate the infrastructure into UE and RAN components.</p>

      <Callout type="Important">
        <p>
          The connections mentioned here only consider the <strong>data plane</strong>.
        </p>
      </Callout>

      <H3 id="at-ue">At UE</H3>

      <p>
        After the PDU session establishment procedure, the UE gets its IP address from the PDU Session
        Establishment Accept, connects to the RAN data plane, and brings up the TUN device.
      </p>

      <H4 id="connect-to-the-ran-data-plane">Connect to the RAN data plane</H4>

      <p>
        The UE dials the RAN data plane over UDP and sends an initial packet with its IMSI, so the RAN can
        bind the UDP address to the UE (<code>connectToRanDataPlane</code> in <code>ue/ue.go</code>):
      </p>

      <CodeBlock
        lang="go"
        code={`conn, err := util.UdpDialWithOptionalLocalAddress(u.ranDataPlaneIp, u.ranDataPlanePort, u.localDataPlaneIp)
u.ranDataPlaneConn = conn

_, err = u.ranDataPlaneConn.Write([]byte(constant.UE_DATA_PLANE_INITIAL_PACKET + " " + constant.UE_IMSI_PREFIX + u.supi))`}
      />

      <p>
        The initial packet is <code>{'initial packet imsi-<SUPI>'}</code>. When the master gNB turns NR-DC on
        with the <code>tunnel update</code> message, the UE also dials the secondary RAN data plane given in
        the message and sends the same initial packet.
      </p>

      <H4 id="bring-up-a-network-device-in-kernel-space">Bring up a network device in kernel space</H4>

      <p>
        This network device will act as an entry point for user traffic from kernel space to user space. We
        use the <A href="https://github.com/songgao/water">water</A> library to create and manage TUN devices
        (<code>ue/tun.go</code>).
      </p>

      <ol>
        <li>
          <p>
            Using the <A href="https://github.com/songgao/water">water</A> library to bring up a network
            device:
          </p>

          <CodeBlock
            lang="go"
            code={`tunCfg := water.Config{ DeviceType: water.TUN }
tunCfg.Name = ueTunnelDeviceName

tun, err := water.New(tunCfg)`}
          />
        </li>

        <li>
          <p>Set up the device with UE IP:</p>

          <CodeBlock
            lang="go"
            code={`cmds := [][]string{
  {"ip", "addr", "add", fmt.Sprintf("%s/32", ip), "dev", ueTunnelDeviceName},
  {"ip", "link", "set", "dev", ueTunnelDeviceName, "up"},
}

for _, cmd := range cmds {
  if err := exec.Command(cmd[0], cmd[1:]...).Run(); err != nil {
    return nil, fmt.Errorf("error bringing up tunnel device: %v", err)
  }
}`}
          />
        </li>
      </ol>

      <p>When the UE stops, the device is brought down and deleted.</p>

      <H4 id="set-up-packet-forwarding-channels">Set up packet forwarding channels</H4>

      <p>
        Here we will set up two channels to transmit packets between the <strong>READER</strong> and{' '}
        <strong>TRANSMITTER</strong> (<code>setupTunnelDevice</code> in <code>ue/ue.go</code>).
      </p>

      <ol>
        <li>
          <p>
            Uplink (read from tunnel device and send to RAN). IPv6 packets are dropped, and each packet is
            copied before it is passed to the channel, because the read buffer is reused:
          </p>

          <CodeBlock
            lang="go"
            code={`u.readFromTun = make(chan []byte)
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
}()`}
          />
        </li>

        <li>
          <p>
            Downlink (receive from RAN and write to tunnel device). The reader takes the connection as an
            argument, so the same function serves the master RAN, the secondary RAN in NR-DC, and the target
            RAN after handover:
          </p>

          <CodeBlock
            lang="go"
            code={`u.readFromRan = make(chan []byte, 2)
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
}`}
          />
        </li>
      </ol>

      <H4 id="data-plane-packet-handler-transmit-packets-between-tun-and-ran">
        Data plane packet handler (transmit packets between TUN and RAN)
      </H4>

      <p>
        Using <code>select</code> statement with for loops to handle bidirectional traffic (
        <code>handleDataPlane</code> in <code>ue/ue.go</code>). With NR-DC enabled, uplink packets whose
        destination matches the QoS rule of the PDU session go to the secondary RAN, and the others go to the
        master RAN.
      </p>

      <CodeBlock
        lang="go"
        code={`for {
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
}`}
      />

      <H3 id="at-ran">At RAN</H3>

      <p>
        The RAN keeps three maps to forward the data plane (<code>gnb/gnb.go</code>):
      </p>

      <Table>
        <thead>
          <tr>
            <th>Map</th>
            <th>Key</th>
            <th>Value</th>
            <th>Usage</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>dlTeidToUe</code>
            </td>
            <td>DL TEID</td>
            <td>
              <code>*RanUe</code> / <code>*XnUe</code>
            </td>
            <td>Downlink: find the UE of a GTP packet</td>
          </tr>

          <tr>
            <td>
              <code>addressToUe</code>
            </td>
            <td>UE UDP address</td>
            <td>
              <code>*RanUe</code> / <code>*XnUe</code>
            </td>
            <td>Uplink: find the UE of a UDP packet</td>
          </tr>

          <tr>
            <td>
              <code>imsiTodlTeidAndUeType</code>
            </td>
            <td>IMSI</td>
            <td>DL TEID and UE type</td>
            <td>Bind the UDP address of the initial packet to the UE</td>
          </tr>
        </tbody>
      </Table>

      <p>
        Both <code>RanUe</code> and <code>XnUe</code> implement the <code>Ue</code> interface (
        <code>gnb/ueInterface.go</code>), so the forwarding does not care about the UE type:
      </p>

      <CodeBlock
        lang="go"
        code={`type Ue interface {
    GetIMSI() string
    GetUlTeid() []byte
    GetDlTeid() []byte
    GetDataPlaneAddress() *net.UDPAddr
    SetDataPlaneAddress(*net.UDPAddr)
}`}
      />

      <p>
        DL TEIDs are allocated by the <code>TeidGenerator</code> (<code>gnb/gtp.go</code>) from{' '}
        <code>00000001</code> to <code>0000ffff</code>, and released with the UE.
      </p>

      <H4 id="bind-the-ue-data-plane-address">Bind the UE data plane address</H4>

      <p>
        When the PDU session of a UE (or an XnUe in NR-DC) is set up, the RAN stores its DL TEID and UE type
        in <code>imsiTodlTeidAndUeType</code>. When the initial packet arrives, the RAN waits until the IMSI
        is ready (up to 10 seconds), then stores the UDP address of the UE in the UE and in{' '}
        <code>addressToUe</code> (<code>handleUeDataPlaneInitialPacket</code>).
      </p>

      <H4 id="uplink-ran-receives-packets-from-ue-and-formats-them-as-gtp-packets-for-sending-to-upf">
        Uplink (RAN receives packets from UE and formats them as GTP packets for sending to UPF)
      </H4>

      <ol>
        <li>
          <p>
            RAN continuously reads from the data plane UDP server. The initial packet binds the address, and
            the other packets are user data:
          </p>

          <CodeBlock
            lang="go"
            code={`func (g *Gnb) startDataPlaneProcessor() {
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
}`}
          />
        </li>

        <li>
          <p>
            <code>handleUeDataPlanePacket</code> finds the UE by <code>addressToUe</code>, and formats a GTP
            header with the UE's UL TEID in front of the original packet. Then this GTP packet will be written
            to the gtpChannel for later transmission:
          </p>

          <CodeBlock
            lang="go"
            code={`gtpHeader := make([]byte, 12)

gtpHeader[0] = 0x32
gtpHeader[1] = 0xff
binary.BigEndian.PutUint16(gtpHeader[2:], uint16(len(packet)+4))
copy(gtpHeader[4:], teid)
gtpHeader[8], gtpHeader[9], gtpHeader[10], gtpHeader[11] = 0x00, 0x00, 0x00, 0x00

gtpPacket := append(gtpHeader, packet...)
gtpChannel <- gtpPacket`}
          />
        </li>

        <li>
          <p>
            RAN reads GTP packets from gtpChannel and sends them to UPF (N3 Connection,{' '}
            <code>forwardGtpPacketToN3Conn</code>):
          </p>

          <CodeBlock
            lang="go"
            code={`for {
    select {
    case <-ctx.Done():
        return
    case packet := <-gtpChannel:
        n, err := n3Conn.Write(packet)
        if err != nil {
          return
        }
    }
}`}
          />
        </li>
      </ol>

      <H4 id="downlink-ran-receives-packets-from-upf-and-removes-their-gtp-header-for-sending-to-ue">
        Downlink (RAN receives packets from UPF and removes their GTP header for sending to UE)
      </H4>

      <ol>
        <li>
          <p>
            Receive the GTP packet from N3 connection and pass the packet to the forward function (
            <code>receiveGtpPacketFromN3Conn</code>). Read errors other than a closed connection (e.g. ICMP
            port unreachable) and packets shorter than the GTP header are dropped:
          </p>

          <CodeBlock
            lang="go"
            code={`for {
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
}`}
          />
        </li>

        <li>
          <p>
            Parse the GTP packet and forward to the UE by TEID (from <code>dlTeidToUe</code>):
          </p>

          <CodeBlock
            lang="go"
            code={`teid, payload, err := parseGtpPacket(gtpPacket)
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
n, err := ranDataPlaneServer.WriteToUDP(payload, dataPlaneAddress)`}
          />
        </li>

        <li>
          <p>GTP packet parsing function:</p>

          <CodeBlock
            lang="go"
            code={`func parseGtpPacket(gtpPacket []byte) (string, []byte, error) {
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
}`}
          />
        </li>
      </ol>

      <H2 id="conclusion">
        <strong>Conclusion</strong>
      </H2>

      <p>
        This document presents a comprehensive design for implementing GTP-U functionality in user space,
        providing greater flexibility for testing and development purposes, particularly for dynamic NR-DC
        features in free5GC. The implementation separates concerns between UE and RAN components, with clear
        packet forwarding mechanisms for both uplink and downlink traffic.
      </p>

      <p>The key benefits of this approach include:</p>

      <ul>
        <li>Enhanced control over GTP-U packet processing</li>

        <li>Better debugging and monitoring capabilities</li>

        <li>Easier integration with test frameworks</li>

        <li>Flexibility in implementing custom GTP-U behaviors</li>
      </ul>

      <p>
        While there may be some performance overhead compared to kernel-space implementations, the gained
        flexibility makes this approach valuable for research and development scenarios.
      </p>
    </>
  )
}
