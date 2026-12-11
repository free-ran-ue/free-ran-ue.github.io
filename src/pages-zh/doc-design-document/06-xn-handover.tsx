import { A, Callout, CodeBlock, H2, H3 } from '@/components/doc'

export const title = 'Xn Handover'

export default function Page() {
  return (
    <>
      <h1 id="xn-handover">Xn Handover</h1>

      <Callout type="Note">
        <p>
          Xn Handover 透過 Xn 介面，將單一連線的 UE 從 source gNB 切換到 target gNB。Target gNB 會以
          <strong>Path Switch Request</strong>切換核心網路中的下行路徑，因此 UE 可以保留其 PDU Session。
        </p>
      </Callout>

      <H2 id="trigger">觸發方式</H2>

      <p>
        Xn Handover 是由 console 透過 source gNB 的 API 觸發（請參考
        <A href="/doc-design-document/02-gnb/#api">gNB API</A>）：
      </p>

      <CodeBlock
        lang="text"
        code={`POST /api/gnb/ue/handover/target
{ "imsi": "imsi-208930000000001", "xnDialIp": "10.0.1.3", "xnDialPort": 31415 }`}
      />

      <p>
        <code>xnDialIp</code> / <code>xnDialPort</code> 是 target gNB 的 Xn 監聽位址。Console 會從 target gNB
        的 <code>GET /api/gnb/xn</code> 取得此位址，因此任何啟用 Xn 的 gNB 都可以作為 target gNB，且不需要設定{' '}
        <code>xnDialIp</code> / <code>xnDialPort</code>。
      </p>

      <p>UE 必須處於單一連線：處於 NR-DC 的 UE，或是位於 static NR-DC gNB 上的 UE，都會被拒絕。</p>

      <H2 id="procedure">流程</H2>

      <CodeBlock
        lang="text"
        code={` UE              source gNB                  target gNB                  AMF
  |                  |  HandoverRequest (Xn)     |                        |
  |                  |-------------------------->|  admit UE, allocate     |
  |                  |  HandoverRequestAck (Xn)  |  DL TEID                |
  |                  |<--------------------------|                        |
  |  handover command|                           |                        |
  |<-----------------|                           |                        |
  |  handover complete (control plane) + initial packet (data plane)       |
  |--------------------------------------------->|                        |
  |                  |                           |  PathSwitchRequest     |
  |                  |                           |----------------------->|
  |                  |                           |  PathSwitchRequestAck  |
  |                  |                           |<-----------------------|
  |                  |  UEContextReleaseCommand  |                        |
  |                  |<--------------------------|                        |
  |  release UE      |                           |                        |`}
      />

      <H3 id="at-source-gnb">Source gNB 端</H3>

      <p>
        <code>gnb/handover.go</code> 中的 <code>processUeHandoverOut</code>：
      </p>

      <ol>
        <li>
          <p>
            將 UE 的 handover 狀態設為 <code>preparing</code>，如此一來，針對該 UE 的第二次 handover 或 NR-DC
            modify 都會被拒絕。
          </p>
        </li>

        <li>
          <p>
            以一次 Xn 往返將 <code>HandoverRequest</code> 送給 target gNB。其中{' '}
            <code>SourceToTargetTransparentContainer</code> 攜帶：
          </p>

          <CodeBlock
            lang="go"
            code={`type handoverContainer struct {
    MobileIdentity5GS string \`json:"mobileIdentity5GS"\`

    SourceXnIp   string \`json:"sourceXnIp,omitempty"\`
    SourceXnPort int    \`json:"sourceXnPort,omitempty"\`
}`}
          />

          <p>
            <code>SourceXnIp</code> / <code>SourceXnPort</code> 即 source gNB 的 <code>xnListenIp</code> /{' '}
            <code>xnListenPort</code>。Target gNB 沒有設定任何 Xn peer，因此在 handover
            結束時會使用此位址來聯繫 source gNB。
          </p>
        </li>

        <li>
          <p>
            解析 <code>HandoverRequestAcknowledge</code>。其 container 為 <code>HandoverCommand</code>，內含
            target gNB 的 RAN 控制平面與資料平面位址。
          </p>
        </li>

        <li>
          <p>
            將 UE 的狀態設為 <code>handed out</code>，並透過 N1 將 handover command 送給 UE：
          </p>

          <CodeBlock
            lang="text"
            code={`handover command {"ranControlPlaneIp":"10.0.2.1","ranControlPlanePort":31413,"ranDataPlaneIp":"10.0.2.1","ranDataPlanePort":31414}`}
          />
        </li>

        <li>
          <p>
            等待 target gNB 送來的 <code>UEContextReleaseCommand</code>（最多{' '}
            <code>2 * HANDOVER_TIMEOUT</code>），接著在本地釋放該 UE。步驟 4 與 5 與
            <A href="/doc-design-document/07-n2-handover/">N2 Handover</A>共用（<code>handOverUe</code>
            ），兩者的差別只在於 release 的來源不同。
          </p>
        </li>
      </ol>

      <H3 id="at-target-gnb">Target gNB 端</H3>

      <ol>
        <li>
          <code>xnHandoverRequestProcessor</code>：依據 <code>HandoverRequest</code> 接納該 UE（
          <code>newIncomingHandoverUe</code>，與 N2 Handover 共用）（AMF UE NGAP ID、UL TEID、UE security
          capabilities、mobile identity），配置 RAN UE NGAP ID 與 DL TEID，並將 container 中 source gNB 的 Xn
          位址綁定到 <code>RanUe</code>。沒有 <code>sourceXnPort</code> 的請求會被拒絕。若{' '}
          <code>sourceXnIp</code> 為空或未指定（<code>0.0.0.0</code>），則改用該 Xn 請求的來源 IP。
        </li>

        <li>
          將 UE 保留為 pending 狀態，並以帶有 DL TEID 與 <code>HandoverCommand</code> 的{' '}
          <code>HandoverRequestAcknowledge</code> 回覆。若 pending 的 UE 未在 <code>HANDOVER_TIMEOUT</code>{' '}
          內抵達，則會被釋放。
        </li>

        <li>
          <code>handleHandoverInConnection</code>：UE 以 <code>{'handover complete <imsi>'}</code> 連線到 RAN
          控制平面，pending 的 UE 即成為受服務的 UE。
        </li>

        <li>
          <code>processPathSwitch</code>：將帶有新 DL TEID 的 <code>PathSwitchRequest</code> 送給 AMF，並等待{' '}
          <code>PathSwitchRequestAcknowledge</code>（最多 <code>HANDOVER_TIMEOUT</code>）。
        </li>

        <li>
          依綁定的 Xn 位址，將帶有成功或失敗原因的 <code>UEContextReleaseCommand</code> 送給 source
          gNB，接著解除綁定。
        </li>
      </ol>

      <H2 id="at-ue">UE 端</H2>

      <p>
        <code>ue/ue.go</code> 中的 <code>handleHandoverCommand</code>：
      </p>

      <ol>
        <li>NR-DC 啟用時忽略此 command。</li>

        <li>
          連線到 target gNB 的 RAN 控制平面，並送出 <code>{'handover complete <imsi>'}</code>。
        </li>

        <li>連線到 target gNB 的 RAN 資料平面，並送出初始封包。</li>

        <li>切換到新的連線，並關閉與 source gNB 的連線。TUN 裝置與 PDU Session 會保留。</li>
      </ol>
    </>
  )
}
