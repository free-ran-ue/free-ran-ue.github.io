import{c as e,d as t,i as n,m as r,n as i,o as a,r as o,s,u as c}from"./index-A9mx-xxU.js";var l=r(),u=`Userspace GTP-U`;function d(){return(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(`h1`,{id:`userspace-gtp-u`,children:`Userspace GTP-U`}),(0,l.jsx)(a,{id:`introduction`,children:(0,l.jsx)(`strong`,{children:`簡介`})}),(0,l.jsxs)(`p`,{children:[`目前開源的 RAN 與 UE 模擬器中，GTP-U 功能通常實作於核心空間（kernel space）。例如`,` `,(0,l.jsx)(i,{href:`https://github.com/HewlettPackard/PacketRusher`,children:`PacketRusher`}),` 就是使用`,` `,(0,l.jsx)(i,{href:`https://github.com/free5gc/gtp5g`,children:`gtp5g`}),` 核心模組來處理 GTP 封包轉送。`]}),(0,l.jsxs)(`p`,{children:[`然而，若希望更彈性地控制 GTP-U，將它移到使用者空間（user space）會是更好的選擇。本專案的目標是測試`,` `,(0,l.jsx)(i,{href:`https://github.com/free5gc/free5gc`,children:`free5GC`}),` 中的 Dynamic NR-DC 功能。雖然將 GTP-U 移到 userspace 可能帶來一些效能開銷，但能為開發與測試提供更大的彈性。`]}),(0,l.jsx)(a,{id:`overview`,children:(0,l.jsx)(`strong`,{children:`概觀`})}),(0,l.jsxs)(`p`,{children:[`以下以 ICMP 流程（也就是 `,(0,l.jsx)(`code`,{children:`ping`}),`）為例。`]}),(0,l.jsx)(s,{id:`uplink`,children:`上行（Uplink）`}),(0,l.jsx)(c,{chart:`graph LR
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
    class UPF upf;`}),(0,l.jsxs)(`ol`,{children:[(0,l.jsx)(`li`,{children:`在 UE 中建立一個 TUN 裝置，作為使用者流量的虛擬網路介面。`}),(0,l.jsx)(`li`,{children:`UE 在 userspace 中從 TUN 裝置讀取封包，並透過 UDP 送往 RAN 模擬器。`}),(0,l.jsx)(`li`,{children:`RAN 模擬器接收來自 UE 的資料，並以分配到的 TEID 將封包封裝成 GTP-U 封包。`}),(0,l.jsx)(`li`,{children:`RAN 模擬器透過 UDP（port 2152）將封裝好的 GTP-U 封包送往 UPF。`})]}),(0,l.jsx)(s,{id:`downlink`,children:`下行（Downlink）`}),(0,l.jsx)(c,{chart:`graph LR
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
  class UE_Kernel kernel;`}),(0,l.jsxs)(`ol`,{children:[(0,l.jsx)(`li`,{children:`當 UPF 有資料要送給 UE 時，會將資料封裝成 GTP-U 封包，並透過 UDP（port 2152）送往 RAN 模擬器。`}),(0,l.jsx)(`li`,{children:`RAN 模擬器接收 GTP-U 封包，依據 TEID 解封裝，並將原始 IP 封包轉送給對應的 UE。`}),(0,l.jsx)(`li`,{children:`UE 模擬器在 userspace 中接收封包，並將原始封包寫入 TUN 裝置。`}),(0,l.jsx)(`li`,{children:`UE 的 kernel 處理該封包並產生回應（例如 ping reply）。`})]}),(0,l.jsx)(a,{id:`implementation`,children:(0,l.jsx)(`strong`,{children:`實作`})}),(0,l.jsx)(`p`,{children:`為了說明實作方式，我們將整體架構分為 UE 與 RAN 兩個部分。`}),(0,l.jsx)(o,{type:`Important`,children:(0,l.jsxs)(`p`,{children:[`這裡提到的連線只考慮`,(0,l.jsx)(`strong`,{children:`資料平面`}),`。`]})}),(0,l.jsx)(s,{id:`at-ue`,children:`UE 端`}),(0,l.jsx)(`p`,{children:`完成 PDU Session Establishment 流程後，UE 從 PDU Session Establishment Accept 中取得自己的 IP 位址，連線到 RAN 的資料平面，並啟動 TUN 裝置。`}),(0,l.jsx)(e,{id:`connect-to-the-ran-data-plane`,children:`連線到 RAN 資料平面`}),(0,l.jsxs)(`p`,{children:[`UE 透過 UDP 連線到 RAN 的資料平面，並送出帶有自身 IMSI 的 initial packet，讓 RAN 能將該 UDP 位址綁定到此 UE（`,(0,l.jsx)(`code`,{children:`ue/ue.go`}),` 中的 `,(0,l.jsx)(`code`,{children:`connectToRanDataPlane`}),`）：`]}),(0,l.jsx)(n,{lang:`go`,code:`conn, err := util.UdpDialWithOptionalLocalAddress(u.ranDataPlaneIp, u.ranDataPlanePort, u.localDataPlaneIp)
u.ranDataPlaneConn = conn

_, err = u.ranDataPlaneConn.Write([]byte(constant.UE_DATA_PLANE_INITIAL_PACKET + " " + constant.UE_IMSI_PREFIX + u.supi))`}),(0,l.jsxs)(`p`,{children:[`Initial packet 的內容為 `,(0,l.jsx)(`code`,{children:`initial packet imsi-<SUPI>`}),`。當 Master gNB 以`,` `,(0,l.jsx)(`code`,{children:`tunnel update`}),` 訊息開啟 NR-DC 時，UE 也會連線到訊息中指定的 Secondary RAN 資料平面，並送出相同的 initial packet。`]}),(0,l.jsx)(e,{id:`bring-up-a-network-device-in-kernel-space`,children:`在核心空間啟動網路裝置`}),(0,l.jsxs)(`p`,{children:[`這個網路裝置將作為使用者流量從核心空間進入 userspace 的入口。我們使用`,` `,(0,l.jsx)(i,{href:`https://github.com/songgao/water`,children:`water`}),` 函式庫來建立並管理 TUN 裝置（`,(0,l.jsx)(`code`,{children:`ue/tun.go`}),`）。`]}),(0,l.jsxs)(`ol`,{children:[(0,l.jsxs)(`li`,{children:[(0,l.jsxs)(`p`,{children:[`使用 `,(0,l.jsx)(i,{href:`https://github.com/songgao/water`,children:`water`}),` 函式庫啟動網路裝置：`]}),(0,l.jsx)(n,{lang:`go`,code:`tunCfg := water.Config{ DeviceType: water.TUN }
tunCfg.Name = ueTunnelDeviceName

tun, err := water.New(tunCfg)`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsx)(`p`,{children:`以 UE IP 設定該裝置：`}),(0,l.jsx)(n,{lang:`go`,code:`cmds := [][]string{
  {"ip", "addr", "add", fmt.Sprintf("%s/32", ip), "dev", ueTunnelDeviceName},
  {"ip", "link", "set", "dev", ueTunnelDeviceName, "up"},
}

for _, cmd := range cmds {
  if err := exec.Command(cmd[0], cmd[1:]...).Run(); err != nil {
    return nil, fmt.Errorf("error bringing up tunnel device: %v", err)
  }
}`})]})]}),(0,l.jsx)(`p`,{children:`UE 停止時，該裝置會被關閉並刪除。`}),(0,l.jsx)(e,{id:`set-up-packet-forwarding-channels`,children:`設定封包轉送 channel`}),(0,l.jsxs)(`p`,{children:[`這裡會建立兩個 channel，用於在 `,(0,l.jsx)(`strong`,{children:`READER`}),` 與 `,(0,l.jsx)(`strong`,{children:`TRANSMITTER`}),` 之間傳遞封包（`,(0,l.jsx)(`code`,{children:`ue/ue.go`}),` 中的 `,(0,l.jsx)(`code`,{children:`setupTunnelDevice`}),`）。`]}),(0,l.jsxs)(`ol`,{children:[(0,l.jsxs)(`li`,{children:[(0,l.jsx)(`p`,{children:`上行（從 tunnel 裝置讀取並送往 RAN）。IPv6 封包會被丟棄；由於讀取 buffer 會被重複使用，每個封包在傳入 channel 前都會先複製一份：`}),(0,l.jsx)(n,{lang:`go`,code:`u.readFromTun = make(chan []byte)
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
}()`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsx)(`p`,{children:`下行（從 RAN 接收並寫入 tunnel 裝置）。讀取函式以連線作為參數，因此同一個函式可同時服務 Master RAN、NR-DC 中的 Secondary RAN，以及 handover 後的目標 RAN：`}),(0,l.jsx)(n,{lang:`go`,code:`u.readFromRan = make(chan []byte, 2)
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
}`})]})]}),(0,l.jsx)(e,{id:`data-plane-packet-handler-transmit-packets-between-tun-and-ran`,children:`資料平面封包處理程序（在 TUN 與 RAN 之間傳遞封包）`}),(0,l.jsxs)(`p`,{children:[`使用 for 迴圈搭配 `,(0,l.jsx)(`code`,{children:`select`}),` 敘述處理雙向流量（`,(0,l.jsx)(`code`,{children:`ue/ue.go`}),` 中的`,` `,(0,l.jsx)(`code`,{children:`handleDataPlane`}),`）。啟用 NR-DC 時，目的位址符合 PDU Session QoS rule 的上行封包會送往 Secondary RAN，其餘則送往 Master RAN。`]}),(0,l.jsx)(n,{lang:`go`,code:`for {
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
}`}),(0,l.jsx)(s,{id:`at-ran`,children:`RAN 端`}),(0,l.jsxs)(`p`,{children:[`RAN 維護三個 map 來轉送資料平面流量（`,(0,l.jsx)(`code`,{children:`gnb/gnb.go`}),`）：`]}),(0,l.jsxs)(t,{children:[(0,l.jsx)(`thead`,{children:(0,l.jsxs)(`tr`,{children:[(0,l.jsx)(`th`,{children:`Map`}),(0,l.jsx)(`th`,{children:`Key`}),(0,l.jsx)(`th`,{children:`Value`}),(0,l.jsx)(`th`,{children:`用途`})]})}),(0,l.jsxs)(`tbody`,{children:[(0,l.jsxs)(`tr`,{children:[(0,l.jsx)(`td`,{children:(0,l.jsx)(`code`,{children:`dlTeidToUe`})}),(0,l.jsx)(`td`,{children:`DL TEID`}),(0,l.jsxs)(`td`,{children:[(0,l.jsx)(`code`,{children:`*RanUe`}),` / `,(0,l.jsx)(`code`,{children:`*XnUe`})]}),(0,l.jsx)(`td`,{children:`下行：找出 GTP 封包所屬的 UE`})]}),(0,l.jsxs)(`tr`,{children:[(0,l.jsx)(`td`,{children:(0,l.jsx)(`code`,{children:`addressToUe`})}),(0,l.jsx)(`td`,{children:`UE 的 UDP 位址`}),(0,l.jsxs)(`td`,{children:[(0,l.jsx)(`code`,{children:`*RanUe`}),` / `,(0,l.jsx)(`code`,{children:`*XnUe`})]}),(0,l.jsx)(`td`,{children:`上行：找出 UDP 封包所屬的 UE`})]}),(0,l.jsxs)(`tr`,{children:[(0,l.jsx)(`td`,{children:(0,l.jsx)(`code`,{children:`imsiTodlTeidAndUeType`})}),(0,l.jsx)(`td`,{children:`IMSI`}),(0,l.jsx)(`td`,{children:`DL TEID 與 UE 類型`}),(0,l.jsx)(`td`,{children:`將 initial packet 的 UDP 位址綁定到 UE`})]})]})]}),(0,l.jsxs)(`p`,{children:[(0,l.jsx)(`code`,{children:`RanUe`}),` 與 `,(0,l.jsx)(`code`,{children:`XnUe`}),` 都實作了 `,(0,l.jsx)(`code`,{children:`Ue`}),` 介面（`,(0,l.jsx)(`code`,{children:`gnb/ueInterface.go`}),`），因此轉送時不需要在意 UE 的類型：`]}),(0,l.jsx)(n,{lang:`go`,code:`type Ue interface {
    GetIMSI() string
    GetUlTeid() []byte
    GetDlTeid() []byte
    GetDataPlaneAddress() *net.UDPAddr
    SetDataPlaneAddress(*net.UDPAddr)
}`}),(0,l.jsxs)(`p`,{children:[`DL TEID 由 `,(0,l.jsx)(`code`,{children:`TeidGenerator`}),`（`,(0,l.jsx)(`code`,{children:`gnb/gtp.go`}),`）從 `,(0,l.jsx)(`code`,{children:`00000001`}),` 到`,` `,(0,l.jsx)(`code`,{children:`0000ffff`}),` 進行分配，並隨 UE 一同釋放。`]}),(0,l.jsx)(e,{id:`bind-the-ue-data-plane-address`,children:`綁定 UE 資料平面位址`}),(0,l.jsxs)(`p`,{children:[`當 UE（或 NR-DC 中的 XnUe）的 PDU Session 建立完成時，RAN 會將其 DL TEID 與 UE 類型存入`,` `,(0,l.jsx)(`code`,{children:`imsiTodlTeidAndUeType`}),`。當 initial packet 抵達時，RAN 會等待該 IMSI 就緒（最多 10 秒），接著將 UE 的 UDP 位址存入 UE 本身以及 `,(0,l.jsx)(`code`,{children:`addressToUe`}),`（`,(0,l.jsx)(`code`,{children:`handleUeDataPlaneInitialPacket`}),`）。`]}),(0,l.jsx)(e,{id:`uplink-ran-receives-packets-from-ue-and-formats-them-as-gtp-packets-for-sending-to-upf`,children:`上行（RAN 接收來自 UE 的封包，並將其組成 GTP 封包送往 UPF）`}),(0,l.jsxs)(`ol`,{children:[(0,l.jsxs)(`li`,{children:[(0,l.jsx)(`p`,{children:`RAN 持續從資料平面的 UDP server 讀取資料。Initial packet 用於綁定位址，其餘封包則是使用者資料：`}),(0,l.jsx)(n,{lang:`go`,code:`func (g *Gnb) startDataPlaneProcessor() {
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
}`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsxs)(`p`,{children:[(0,l.jsx)(`code`,{children:`handleUeDataPlanePacket`}),` 透過 `,(0,l.jsx)(`code`,{children:`addressToUe`}),` 找出 UE，並在原始封包前方加上帶有該 UE UL TEID 的 GTP header。接著這個 GTP 封包會被寫入 gtpChannel，等待後續傳送：`]}),(0,l.jsx)(n,{lang:`go`,code:`gtpHeader := make([]byte, 12)

gtpHeader[0] = 0x32
gtpHeader[1] = 0xff
binary.BigEndian.PutUint16(gtpHeader[2:], uint16(len(packet)+4))
copy(gtpHeader[4:], teid)
gtpHeader[8], gtpHeader[9], gtpHeader[10], gtpHeader[11] = 0x00, 0x00, 0x00, 0x00

gtpPacket := append(gtpHeader, packet...)
gtpChannel <- gtpPacket`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsxs)(`p`,{children:[`RAN 從 gtpChannel 讀取 GTP 封包並送往 UPF（N3 連線，`,(0,l.jsx)(`code`,{children:`forwardGtpPacketToN3Conn`}),`）：`]}),(0,l.jsx)(n,{lang:`go`,code:`for {
    select {
    case <-ctx.Done():
        return
    case packet := <-gtpChannel:
        n, err := n3Conn.Write(packet)
        if err != nil {
          return
        }
    }
}`})]})]}),(0,l.jsx)(e,{id:`downlink-ran-receives-packets-from-upf-and-removes-their-gtp-header-for-sending-to-ue`,children:`下行（RAN 接收來自 UPF 的封包，移除 GTP header 後送往 UE）`}),(0,l.jsxs)(`ol`,{children:[(0,l.jsxs)(`li`,{children:[(0,l.jsxs)(`p`,{children:[`從 N3 連線接收 GTP 封包，並將封包交給轉送函式（`,(0,l.jsx)(`code`,{children:`receiveGtpPacketFromN3Conn`}),`）。除了連線已關閉之外的讀取錯誤（例如 ICMP port unreachable），以及長度短於 GTP header 的封包都會被丟棄：`]}),(0,l.jsx)(n,{lang:`go`,code:`for {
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
}`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsxs)(`p`,{children:[`解析 GTP 封包，並依 TEID（查詢 `,(0,l.jsx)(`code`,{children:`dlTeidToUe`}),`）轉送給 UE：`]}),(0,l.jsx)(n,{lang:`go`,code:`teid, payload, err := parseGtpPacket(gtpPacket)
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
n, err := ranDataPlaneServer.WriteToUDP(payload, dataPlaneAddress)`})]}),(0,l.jsxs)(`li`,{children:[(0,l.jsx)(`p`,{children:`GTP 封包解析函式：`}),(0,l.jsx)(n,{lang:`go`,code:`func parseGtpPacket(gtpPacket []byte) (string, []byte, error) {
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
}`})]})]}),(0,l.jsx)(a,{id:`conclusion`,children:(0,l.jsx)(`strong`,{children:`結論`})}),(0,l.jsx)(`p`,{children:`本文件提出一套在 userspace 中實作 GTP-U 功能的完整設計，為測試與開發提供更大的彈性，特別是針對 free5GC 的 Dynamic NR-DC 功能。此實作將 UE 與 RAN 的職責分開，並為上行與下行流量提供清楚的封包轉送機制。`}),(0,l.jsx)(`p`,{children:`此做法的主要優點包括：`}),(0,l.jsxs)(`ul`,{children:[(0,l.jsx)(`li`,{children:`對 GTP-U 封包處理有更強的控制能力`}),(0,l.jsx)(`li`,{children:`更好的除錯與監控能力`}),(0,l.jsx)(`li`,{children:`更容易與測試框架整合`}),(0,l.jsx)(`li`,{children:`能彈性實作自訂的 GTP-U 行為`})]}),(0,l.jsx)(`p`,{children:`雖然相較於核心空間的實作可能會有一些效能開銷，但所獲得的彈性使此做法在研究與開發情境中相當有價值。`})]})}export{d as default,u as title};