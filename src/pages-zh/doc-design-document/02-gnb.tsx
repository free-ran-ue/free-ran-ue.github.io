import { A, Callout, CodeBlock, H2, H3, Img, Table } from '@/components/doc'
import img0 from '@/assets/images/free-ran.png'

export const title = 'gNB (RAN)'

export default function Page() {
  return (
    <>
      <h1 id="gnb-ran">gNB (RAN)</h1>

      <Callout type="Note">
        <p>
          gNB（gNodeB）是 5G 基地台，負責在核心網路與使用者設備（User Equipment，UE）之間傳遞訊息，在 5G
          網路中擔任無線接取網路（radio access network）節點。
        </p>
      </Callout>

      <H2 id="architecture-overview">架構概觀</H2>

      <p>
        <Img src={img0} alt="free-ran" />
      </p>

      <H2 id="basic-connections">基本連線</H2>

      <H3 id="connections">連線</H3>

      <p>gNB（RAN）會建立四條基本連線：</p>

      <ul>
        <li>
          <p>
            <strong>連往核心網路：</strong>
          </p>

          <ul>
            <li>
              <strong>控制平面</strong>：與 AMF（Access and Mobility Management Function）之間的 NGAP（Next
              Generation Application Protocol）
            </li>

            <li>
              <strong>資料平面</strong>：與 UPF（User Plane Function）之間的 GTP-U（GPRS Tunneling Protocol -
              User Plane）
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>連往 UE（User Equipment）：</strong>
          </p>

          <ul>
            <li>
              <strong>控制平面</strong>：與 UE 之間的 NAS（Non-Access Stratum）信令
            </li>

            <li>
              <strong>資料平面</strong>：透過無線介面與 UE 傳輸原始封包
            </li>
          </ul>
        </li>
      </ul>

      <H3 id="procedures">流程</H3>

      <ol>
        <li>
          <p>
            <strong>與 AMF 進行 NG Setup</strong>（port：<code>38412</code>）
          </p>

          <ul>
            <li>gNB 與 AMF 建立連線，以設定基本運作參數，並向核心網路註冊自己。</li>

            <li>
              此流程包含交換支援的功能、服務的 PLMN（Public Land Mobile Network）以及 TAC（Tracking Area
              Code）資訊。
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>與 UPF 建立 GTP 通道</strong>（port：<code>2152</code>）
          </p>

          <ul>
            <li>gNB 與 UPF 建立 GTP-U 通道，用於轉送使用者資料。</li>

            <li>這些通道以 TEID（Tunnel Endpoint Identifier）值來識別，以正確路由封包。</li>
          </ul>
        </li>

        <li>
          <p>
            <strong>UE 連線管理</strong>
          </p>

          <p>收到新的 UE 控制平面連線時，gNB 會啟動以下流程：</p>

          <ul>
            <li>
              <strong>UE 註冊</strong>：認證 UE 並將其註冊到網路
            </li>

            <li>
              <strong>PDU Session Establishment</strong>：為 UE 的通訊需求建立資料 session
            </li>
          </ul>
        </li>

        <li>
          <p>
            <strong>透過 AMF 進行 N2 Handover</strong>
          </p>

          <ul>
            <li>
              作為來源 gNB 時，gNB 透過 AMF 以 <code>HandoverRequired</code> / <code>HandoverCommand</code> 將
              UE 切換到另一個 gNB；作為目標 gNB 時，則以 <code>HandoverRequest</code> /{' '}
              <code>HandoverRequestAcknowledge</code> / <code>HandoverNotify</code> 接納 UE。請參閱{' '}
              <A href="/doc-design-document/07-n2-handover/">N2 Handover</A>。
            </li>
          </ul>
        </li>
      </ol>

      <H2 id="xn-interface">Xn 介面</H2>

      <p>
        Xn 介面承載 NR-DC 與 Xn Handover 中 gNB 與 gNB 之間的流程。每個 gNB 都會監聽其 YAML 設定檔中的 Xn
        位址：
      </p>

      <CodeBlock
        lang="yaml"
        code={`xnInterface:
  enable: true
  xnListenIp: "10.0.1.2" # Xn address of this gNB, which other gNBs dial
  xnListenPort: 31415
  xnDialIp: "10.0.1.3"   # only for static NR-DC: the secondary gNB
  xnDialPort: 31415`}
      />

      <ul>
        <li>
          啟用 Xn 時必須設定 <code>xnListenIp</code> / <code>xnListenPort</code>。此位址必須能被其他 gNB
          連到（不可為 <code>0.0.0.0</code>），因為 console 會將它提供給其他 gNB 作為 Xn 連線目標。
        </li>

        <li>
          <code>xnDialIp</code> / <code>xnDialPort</code> 只有在 <code>staticNrdc</code> 為 <code>true</code>{' '}
          時才需要設定並使用。Static NR-DC 是在 PDU Session Establishment 期間建立，不需要任何觸發，因此
          Master gNB 會依照設定檔連線到 Secondary gNB。
        </li>

        <li>
          Dynamic NR-DC 與 Xn Handover 永遠不會使用 <code>xnDialIp</code> / <code>xnDialPort</code>。目標 gNB
          由 API 觸發時一併帶入（請參閱 <A href="#api">API</A>）。
        </li>
      </ul>

      <H3 id="transport">傳輸</H3>

      <p>
        每個 Xn 流程都是一次 TCP 往返：發起端 gNB 連線到對端，送出一個 <code>XnPdu</code>，最多等待 5
        秒取得一個 <code>XnPdu</code> 回覆，然後關閉連線（<code>gnb/xn.go</code> 中的 <code>xnRoundTrip</code>
        ）。
      </p>

      <CodeBlock
        lang="go"
        code={`type XnPdu struct {
    ImsiLength uint16 // big-endian length of Imsi
    Imsi       string
    Data       []byte // NGAP message, or the procedure-specific reply
}`}
      />

      <H3 id="procedures_1">流程</H3>

      <p>
        監聽端會依 <code>Data</code> 中的 NGAP 訊息類型分派處理（<code>gnb/xn.go</code> 中的{' '}
        <code>xnInterfaceProcessor</code>）：
      </p>

      <Table>
        <thead>
          <tr>
            <th>NGAP 訊息</th>
            <th>流程</th>
            <th>接收端</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>PDUSessionResourceSetupRequest</code>
            </td>
            <td>Static NR-DC 建立</td>
            <td>Secondary gNB</td>
          </tr>

          <tr>
            <td>
              <code>PDUSessionResourceModifyIndication</code>
            </td>
            <td>Dynamic NR-DC 啟用／停用</td>
            <td>Secondary gNB</td>
          </tr>

          <tr>
            <td>
              <code>PDUSessionResourceModifyConfirm</code>
            </td>
            <td>Dynamic NR-DC 啟用：更新 XnUe 的 UL TEID</td>
            <td>Secondary gNB</td>
          </tr>

          <tr>
            <td>
              <code>HandoverRequest</code>
            </td>
            <td>Xn Handover 準備</td>
            <td>目標 gNB</td>
          </tr>

          <tr>
            <td>
              <code>UEContextReleaseCommand</code>
            </td>
            <td>Xn Handover 完成：在來源端釋放 UE</td>
            <td>來源 gNB</td>
          </tr>
        </tbody>
      </Table>

      <p>
        對於兩種 NR-DC 建立請求（<code>PDUSessionResourceSetupRequest</code> 與{' '}
        <code>PDUSessionResourceModifyIndication</code>），Secondary gNB 回覆的是 JSON 封裝，而非單純的
        payload：
      </p>

      <CodeBlock
        lang="go"
        code={`type xnDcResponse struct {
    Data             []byte \`json:"data"\`                       // the procedure payload
    RanDataPlaneIp   string \`json:"ranDataPlaneIp,omitempty"\`   // the secondary gNB's RAN data plane,
    RanDataPlanePort int    \`json:"ranDataPlanePort,omitempty"\` // only when it accepts the UE
}`}
      />

      <p>
        Master gNB 會將 RAN 資料平面位址保存在 <code>RanUe</code>（<code>dcRanDataPlane</code>）中，並透過{' '}
        <code>tunnel update</code> 訊息傳給 UE，因此 UE 不需要設定 Secondary gNB。
      </p>

      <H3 id="xn-peer-of-a-ue">UE 的 Xn 對端</H3>

      <p>
        需要多次 Xn 往返的流程每次都必須連到同一個對端，因此對端會綁定在 <code>RanUe</code> 上（
        <code>xnPeer</code>）：
      </p>

      <ul>
        <li>
          Dynamic NR-DC：啟用觸發中指定的 Secondary gNB 會綁定到該 UE。之後的 modify confirm
          與停用都會送往它，並在停用後清除。一旦 Secondary gNB 接受了 modify
          indication，即使流程稍後失敗，綁定仍會保留，因為 Secondary gNB 已為該 UE 保有一個 XnUe。
        </li>

        <li>
          Xn Handover（目標 gNB）：來源 gNB 會在 handover request container 中告知自己的 Xn 位址（
          <code>sourceXnIp</code> / <code>sourceXnPort</code>）。目標 gNB 將其綁定到切換進來的 UE，以便回送{' '}
          <code>UEContextReleaseCommand</code>，並在切換完成後清除。
        </li>

        <li>
          Static NR-DC：PDU Session Establishment 時不會綁定對端，而是使用設定檔中的 <code>xnDialIp</code> /{' '}
          <code>xnDialPort</code>。關閉 NR-DC 後，若以 <code>/api/gnb/ue/nrdc/target</code>{' '}
          再次開啟，則會綁定所選的 gNB，與 Dynamic NR-DC 相同。
        </li>
      </ul>

      <H2 id="ue-types">UE 類型</H2>

      <ul>
        <li>
          <p>RanUe</p>

          <ul>
            <li>
              <p>結構</p>

              <CodeBlock
                lang="go"
                code={`type RanUe struct {
    amfUeNgapId int64
    ranUeNgapId int64

    mobileIdentity5GS *ie.MobileId5GS

    ulTeid []byte
    dlTeid []byte

    n1Conn           net.Conn
    dataPlaneAddress *net.UDPAddr

    nrdcIndicator bool

    ueSecurityCapabilities *ngapIe.UESecurityCapabilities

    handoverState HandoverState

    // Xn peer bound by an API trigger: the NRDC secondary gNB, or the source gNB of an incoming handover
    xnPeer *xnPeer

    // RAN data plane address of the NRDC secondary gNB, sent to the UE in the tunnel update message
    dcRanDataPlane *model.TunnelUpdate

    // result of an N2 handover preparation at the source gNB: the HANDOVER COMMAND, or the failure
    handoverCommandChan chan handoverCommandResult

    // the incoming handover is prepared over N2, so the target gNB ends it with HANDOVER NOTIFY
    n2Handover bool

    // ... completion channels and mutexes
}`}
              />
            </li>

            <li>
              <p>功能</p>

              <p>RanUE 用來記錄由 gNB 控制之 UE 的所有資訊。</p>
            </li>
          </ul>
        </li>

        <li>
          <p>XnUE</p>

          <ul>
            <li>
              <p>結構</p>

              <CodeBlock
                lang="go"
                code={`type XnUe struct {
    imsi string

    ulTeid []byte
    dlTeid []byte

    dataPlaneAddress *net.UDPAddr
}`}
              />
            </li>

            <li>
              <p>功能</p>

              <p>
                XnUE 用來記錄從 Master gNB 分流（offload）過來之 UE 的資訊。XnUE 只處理
                <strong>資料平面</strong>訊息，用於在核心網路與 UE 之間轉送封包。
              </p>
            </li>
          </ul>
        </li>
      </ul>

      <H2 id="api">API</H2>

      <p>
        gNB 在設定檔中的 <code>api.ip</code> / <code>api.port</code> 上提供 HTTP API 給 console
        使用，路徑前綴為 <code>/api/gnb</code>。路由定義於 <code>gnb/gnb.go</code> 的{' '}
        <code>initApiRoutes</code>。所有 body 皆為 JSON，且每個回應都帶有 <code>message</code> 欄位。
      </p>

      <Table>
        <thead>
          <tr>
            <th>Method</th>
            <th>路徑</th>
            <th>用途</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>GET</code>
            </td>
            <td>
              <code>/api/gnb/info</code>
            </td>
            <td>gNB 資訊、RAN UE、XnUE 與 Xn 介面</td>
          </tr>

          <tr>
            <td>
              <code>GET</code>
            </td>
            <td>
              <code>/api/gnb/xn</code>
            </td>
            <td>gNB 的 Xn 監聽位址</td>
          </tr>

          <tr>
            <td>
              <code>POST</code>
            </td>
            <td>
              <code>/api/gnb/ue/nrdc</code>
            </td>
            <td>在不指定目標的情況下切換 UE 的 NR-DC 開關</td>
          </tr>

          <tr>
            <td>
              <code>POST</code>
            </td>
            <td>
              <code>/api/gnb/ue/nrdc/target</code>
            </td>
            <td>以 Secondary gNB 為目標，切換 UE 的 NR-DC 開關</td>
          </tr>

          <tr>
            <td>
              <code>POST</code>
            </td>
            <td>
              <code>/api/gnb/ue/handover/target</code>
            </td>
            <td>將 UE 以 Xn Handover 切換到目標 gNB</td>
          </tr>

          <tr>
            <td>
              <code>POST</code>
            </td>
            <td>
              <code>/api/gnb/ue/handover/n2</code>
            </td>
            <td>透過 AMF 將 UE 以 N2 Handover 切換到目標 gNB</td>
          </tr>
        </tbody>
      </Table>

      <H3 id="get-apignbinfo">
        <code>GET /api/gnb/info</code>
      </H3>

      <p>回傳 gNB 資訊：</p>

      <CodeBlock
        lang="json"
        code={`{
    "message": "Get gNB info successful",
    "gnbInfo": {
        "gnbId": "000314",
        "gnbName": "gNB-master",
        "plmnId": "20893",
        "tac": "000001",
        "snssai": { "sst": "1", "sd": "010203" },
        "ranUeList": [ { "imsi": "imsi-208930000000001", "nrdcIndicator": false } ],
        "xnUeList": [],
        "xnInterface": {
            "enable": true,
            "listenIp": "10.0.1.2", "listenPort": 31415,
            "dialIp": "", "dialPort": 0
        }
    }
}`}
      />

      <p>
        <code>dialIp</code> / <code>dialPort</code> 即設定檔中的 <code>xnDialIp</code> /{' '}
        <code>xnDialPort</code>，未設定時為空。只有 Static NR-DC 的 gNB 會使用它。
      </p>

      <p>
        <code>tac</code> 是 gNB 在 NG Setup 中送出的 TAC。它與 <code>gnbId</code> 一起用來識別作為 N2 Handover
        目標的 gNB。
      </p>

      <H3 id="get-apignbxn">
        <code>GET /api/gnb/xn</code>
      </H3>

      <p>回傳 Xn 監聽位址，其他 gNB 會以此作為 Xn 連線目標：</p>

      <CodeBlock
        lang="json"
        code={`{
    "message": "Get gNB Xn interface successful",
    "xnInterface": { "enable": true, "listenIp": "10.0.1.3", "listenPort": 31415 }
}`}
      />

      <H3 id="post-apignbuenrdc">
        <code>POST /api/gnb/ue/nrdc</code>
      </H3>

      <p>請求：</p>

      <CodeBlock lang="json" code={`{ "imsi": "imsi-208930000000001" }`} />

      <p>在不指定目標的情況下切換 UE 的 NR-DC 開關：</p>

      <ul>
        <li>NR-DC 已開啟：停用。Master gNB 會釋放綁定在該 UE 上的 Secondary gNB。</li>

        <li>
          NR-DC 已關閉：只允許在 Static NR-DC 的 gNB 上執行，並使用設定檔中的 Xn 對端。Dynamic NR-DC 的 gNB
          會以 <code>400</code> 拒絕，請改用 <code>/api/gnb/ue/nrdc/target</code>。
        </li>
      </ul>

      <Table>
        <thead>
          <tr>
            <th>Status</th>
            <th>意義</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>200</code>
            </td>
            <td>已切換 NR-DC</td>
          </tr>

          <tr>
            <td>
              <code>400</code>
            </td>
            <td>Body 無效，或在 Dynamic NR-DC 的 gNB 上未指定目標就啟用</td>
          </tr>

          <tr>
            <td>
              <code>409</code>
            </td>
            <td>該 UE 有另一個 NR-DC modify 正在進行中</td>
          </tr>

          <tr>
            <td>
              <code>404</code>
            </td>
            <td>找不到 UE</td>
          </tr>

          <tr>
            <td>
              <code>409</code>
            </td>
            <td>UE 正在進行 handover</td>
          </tr>

          <tr>
            <td>
              <code>500</code>
            </td>
            <td>Modify 流程失敗</td>
          </tr>
        </tbody>
      </Table>

      <H3 id="post-apignbuenrdctarget">
        <code>POST /api/gnb/ue/nrdc/target</code>
      </H3>

      <p>請求：</p>

      <CodeBlock
        lang="json"
        code={`{ "imsi": "imsi-208930000000001", "xnDialIp": "10.0.1.3", "xnDialPort": 31415 }`}
      />

      <p>
        <code>xnDialIp</code> / <code>xnDialPort</code> 是 Secondary gNB 的 Xn 監聽位址（取自其{' '}
        <code>/api/gnb/xn</code>）。
      </p>

      <ul>
        <li>NR-DC 已關閉：以此 Secondary gNB 啟用，並將其綁定到該 UE。</li>

        <li>NR-DC 已開啟：停用。目標必須是綁定在該 UE 上的 Secondary gNB。</li>
      </ul>

      <Table>
        <thead>
          <tr>
            <th>Status</th>
            <th>意義</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>200</code>
            </td>
            <td>已切換 NR-DC</td>
          </tr>

          <tr>
            <td>
              <code>400</code>
            </td>
            <td>Body 或 Xn 連線目標無效</td>
          </tr>

          <tr>
            <td>
              <code>404</code>
            </td>
            <td>找不到 UE</td>
          </tr>

          <tr>
            <td>
              <code>409</code>
            </td>
            <td>
              UE 正在進行 handover、該 UE 有另一個 NR-DC modify 正在進行中，或停用時指定的目標並非已綁定的
              Secondary gNB
            </td>
          </tr>

          <tr>
            <td>
              <code>500</code>
            </td>
            <td>Modify 流程失敗</td>
          </tr>
        </tbody>
      </Table>

      <H3 id="post-apignbuehandovertarget">
        <code>POST /api/gnb/ue/handover/target</code>
      </H3>

      <p>請求：</p>

      <CodeBlock
        lang="json"
        code={`{ "imsi": "imsi-208930000000001", "xnDialIp": "10.0.1.3", "xnDialPort": 31415 }`}
      />

      <p>
        <code>xnDialIp</code> / <code>xnDialPort</code> 是目標 gNB 的 Xn 監聽位址（取自其{' '}
        <code>/api/gnb/xn</code>）。UE 必須處於單一連線，此 gNB 不可為 Static NR-DC 的 gNB，且此 gNB 必須啟用
        Xn。
      </p>

      <Table>
        <thead>
          <tr>
            <th>Status</th>
            <th>意義</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>200</code>
            </td>
            <td>Handover 完成，UE 已在此 gNB 上釋放</td>
          </tr>

          <tr>
            <td>
              <code>400</code>
            </td>
            <td>Body 或 Xn 連線目標無效、Xn 未啟用、UE 處於 NR-DC，或此 gNB 為 Static NR-DC 的 gNB</td>
          </tr>

          <tr>
            <td>
              <code>404</code>
            </td>
            <td>找不到 UE</td>
          </tr>

          <tr>
            <td>
              <code>409</code>
            </td>
            <td>UE 已在進行 handover</td>
          </tr>

          <tr>
            <td>
              <code>500</code>
            </td>
            <td>Handover 失敗</td>
          </tr>
        </tbody>
      </Table>

      <H3 id="post-apignbuehandovern2">
        <code>POST /api/gnb/ue/handover/n2</code>
      </H3>

      <p>請求：</p>

      <CodeBlock
        lang="json"
        code={`{ "imsi": "imsi-208930000000001", "targetGnbId": "314314", "targetTac": "000001" }`}
      />

      <p>
        <code>targetGnbId</code>（3 或 4 bytes 的 hex）與 <code>targetTac</code>（3 bytes 的 hex）用來識別目標
        gNB，其值與目標 gNB 在 NG Setup 中送出的相同（取自其 <code>/api/gnb/info</code>）。Handover 經由 AMF
        進行，因此不需要啟用 Xn。UE 必須處於單一連線，且此 gNB 不可為 Static NR-DC 的 gNB。目標 gNB 由同一個
        AMF 還是另一個 AMF 服務，由核心網路決定。
      </p>

      <Table>
        <thead>
          <tr>
            <th>Status</th>
            <th>意義</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>200</code>
            </td>
            <td>Handover 完成，UE 已在此 gNB 上釋放</td>
          </tr>

          <tr>
            <td>
              <code>400</code>
            </td>
            <td>
              Body 無效、目標 gNB ID 或 TAC 無效、目標 gNB 就是此 gNB、UE 處於 NR-DC，或此 gNB 為 Static NR-DC
              的 gNB
            </td>
          </tr>

          <tr>
            <td>
              <code>404</code>
            </td>
            <td>找不到 UE</td>
          </tr>

          <tr>
            <td>
              <code>409</code>
            </td>
            <td>UE 已在進行 handover</td>
          </tr>

          <tr>
            <td>
              <code>500</code>
            </td>
            <td>
              Handover 失敗，例如 AMF 回覆 handover preparation failure，或在 <code>HANDOVER_TIMEOUT</code>{' '}
              內未收到 handover command
            </td>
          </tr>
        </tbody>
      </Table>

      <H3 id="console-relay">Console 轉送</H3>

      <p>
        Console 不會直接與 Xn 介面溝通。它的 API（前綴為 <code>/api/console</code>，受 JWT 保護，請參閱{' '}
        <code>console/openapi.yaml</code>）會轉送到上述的 gNB API，並在每個請求中帶上 gNB API 的位址（
        <code>ip</code> / <code>port</code>）：
      </p>

      <Table>
        <thead>
          <tr>
            <th>Console API</th>
            <th>gNB API</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>POST /api/console/gnb/info</code>
            </td>
            <td>
              <code>GET /api/gnb/info</code>
            </td>
          </tr>

          <tr>
            <td>
              <code>POST /api/console/gnb/xn</code>
            </td>
            <td>
              <code>GET /api/gnb/xn</code>
            </td>
          </tr>

          <tr>
            <td>
              <code>POST /api/console/gnb/ue/nrdc</code>
            </td>
            <td>
              <code>POST /api/gnb/ue/nrdc</code>
            </td>
          </tr>

          <tr>
            <td>
              <code>POST /api/console/gnb/ue/nrdc/target</code>
            </td>
            <td>
              <code>POST /api/gnb/ue/nrdc/target</code>
            </td>
          </tr>

          <tr>
            <td>
              <code>POST /api/console/gnb/ue/handover/target</code>
            </td>
            <td>
              <code>POST /api/gnb/ue/handover/target</code>
            </td>
          </tr>

          <tr>
            <td>
              <code>POST /api/console/gnb/ue/handover/n2</code>
            </td>
            <td>
              <code>POST /api/gnb/ue/handover/n2</code>
            </td>
          </tr>
        </tbody>
      </Table>

      <p>
        對於 Dynamic NR-DC 與 Xn Handover，前端會先以 <code>/api/console/gnb/xn</code> 取得目標 gNB 的 Xn
        位址，再將其作為 <code>xnDialIp</code> / <code>xnDialPort</code> 傳給來源 gNB。對於 N2
        Handover，前端則將目標 gNB 資訊中的 <code>gnbId</code> / <code>tac</code> 作為{' '}
        <code>targetGnbId</code> / <code>targetTac</code> 傳入。
      </p>

      <H2 id="gtp-forwarding">GTP 轉送</H2>

      <p>gNB 實作 GTP-U 轉送，以處理 UE 與核心網路之間的使用者平面資料，內容包括：</p>

      <ul>
        <li>使用者封包的封裝與解封裝</li>

        <li>以 TEID 為基礎的路由</li>
      </ul>

      <p>
        關於 GTP-U 實作的更多細節，請參閱：
        <A href="/doc-design-document/01-userspace-gtp-u/">Userspace GTP-U</A>
      </p>
    </>
  )
}
