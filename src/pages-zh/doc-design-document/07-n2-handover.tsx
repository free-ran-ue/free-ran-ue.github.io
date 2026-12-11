import { A, Callout, CodeBlock, H2, H3 } from '@/components/doc'

export const title = 'N2 Handover'

export default function Page() {
  return (
    <>
      <h1 id="n2-handover">N2 Handover</h1>

      <Callout type="Note">
        <p>
          N2 Handover 透過 AMF，將單一連線的 UE 從 source gNB 切換到 target gNB（TS 23.502 4.9.1.3、TS 38.413
          8.4）。gNB 之間不會直接溝通：由 AMF 準備 target gNB，並在 UE 抵達時由 target gNB 通知 AMF。UE
          會保留其 PDU Session。
        </p>
      </Callout>

      <H2 id="trigger">觸發方式</H2>

      <p>
        N2 Handover 是由 console 透過 source gNB 的 API 觸發（請參考
        <A href="/doc-design-document/02-gnb/#post-apignbuehandovern2">gNB API</A>）：
      </p>

      <CodeBlock
        lang="text"
        code={`POST /api/gnb/ue/handover/n2
{ "imsi": "imsi-208930000000001", "targetGnbId": "314314", "targetTac": "000001" }`}
      />

      <p>
        <code>targetGnbId</code> / <code>targetTac</code> 是讓 AMF 識別 target gNB 用的，因此必須是 target gNB
        在 NG setup 中送出的 gNB ID 與 TAC。Console 會從 target gNB 的 <code>GET /api/gnb/info</code>{' '}
        取得這些值。
      </p>

      <p>
        UE 必須處於單一連線：處於 NR-DC 的 UE，或是位於 static NR-DC gNB 上的 UE，都會被拒絕。不需要啟用 Xn。
      </p>

      <H3 id="xn-or-n2">Xn 或 N2</H3>

      <p>
        要走 Xn 還是 N2 Handover 並不是由 gNB 決定，而是由觸發方式決定：console 上有 <code>Xn</code> 與{' '}
        <code>N2</code> 兩個按鈕，gNB 也各有一個對應的 API。在同一個環境中兩者都可以使用，例如{' '}
        <code>config/gnb-ho-1.yaml</code> 與 <code>config/gnb-ho-2.yaml</code>。
      </p>

      <p>
        gNB 也不知道 target gNB 是否由同一個 AMF 服務。<code>HandoverRequired</code> 只攜帶 target gNB ID 與
        TAI，由 AMF 找出 target gNB：
      </p>

      <ul>
        <li>Intra-AMF：target gNB 與同一個 AMF 之間有 NG association。</li>

        <li>
          Inter-AMF：target gNB 由另一個 AMF 服務。Source AMF 會以{' '}
          <code>Namf_Communication_CreateUEContext</code> 將 handover 轉交給 target AMF。RAN
          端的訊息都相同，只有核心網路端不同。
        </li>
      </ul>

      <H2 id="procedure">流程</H2>

      <CodeBlock
        lang="text"
        code={` UE            source gNB                    AMF                     target gNB
  |                |  HandoverRequired          |                          |
  |                |  (target gNB ID + TAI)     |                          |
  |                |--------------------------->|  HandoverRequest         |
  |                |                            |------------------------->|  admit UE, allocate
  |                |                            |  HandoverRequestAck      |  RAN UE NGAP ID, DL TEID
  |                |  HandoverCommand           |<-------------------------|
  |                |<---------------------------|                          |
  | handover command                            |                          |
  |<---------------|                            |                          |
  |  handover complete (control plane) + initial packet (data plane)       |
  |------------------------------------------------------------------------>|
  |                |                            |  HandoverNotify          |
  |                |  UEContextReleaseCommand   |<-------------------------|
  |                |<---------------------------|                          |
  |                |  UEContextReleaseComplete  |                          |
  |  release UE    |--------------------------->|                          |`}
      />

      <p>
        在 AMF 與 SMF 之間，<code>HandoverRequiredTransfer</code> 與{' '}
        <code>HandoverRequestAcknowledgeTransfer</code> 會更新 PDU Session，而在 <code>HandoverNotify</code>{' '}
        之後，SMF 會將下行路徑切換到 target gNB 的 DL TEID。
      </p>

      <H3 id="transparent-containers">Transparent containers</H3>

      <p>
        AMF 會原封不動地傳遞 transparent container，因此 free-ran-ue 利用它們攜帶自己的 JSON，做法與
        <A href="/doc-design-document/06-xn-handover/">Xn Handover</A>相同：
      </p>

      <ul>
        <li>
          <p>
            <code>SourceToTargetTransparentContainer</code>（source → target gNB）：UE 的 mobile identity，讓
            target gNB 知道是哪個 UE 要過來。
          </p>

          <CodeBlock
            lang="go"
            code={`type handoverContainer struct {
    MobileIdentity5GS string \`json:"mobileIdentity5GS"\`

    // only set by Xn handover
    SourceXnIp   string \`json:"sourceXnIp,omitempty"\`
    SourceXnPort int    \`json:"sourceXnPort,omitempty"\`
}`}
          />
        </li>

        <li>
          <p>
            <code>TargetToSourceTransparentContainer</code>（target → source gNB）：帶有 target gNB 的 RAN
            控制平面與資料平面位址的 <code>HandoverCommand</code>，由 source gNB 轉送給 UE。
          </p>
        </li>
      </ul>

      <H3 id="at-source-gnb">Source gNB 端</H3>

      <p>
        <code>gnb/n2Handover.go</code> 中的 <code>processUeN2HandoverOut</code>：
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
            將 <code>HandoverRequired</code> 送給 AMF：
          </p>

          <ul>
            <li>
              <code>TargetID</code>：<code>TargetRANNodeID</code>，帶有 target gNB ID 與所選的 TAI（本 gNB 的
              PLMN 與 target TAC）。
            </li>

            <li>
              <code>PDUSessionResourceListHORqd</code>：帶有空的 <code>HandoverRequiredTransfer</code> 的 PDU
              Session。Target gNB 不接收下行資料轉送（downlink data forwarding）。
            </li>

            <li>
              <code>SourceToTargetTransparentContainer</code>：UE 的 mobile identity。
            </li>
          </ul>
        </li>

        <li>
          <p>
            在 UE 的 <code>handoverCommandChan</code> 上等待 AMF 的結果（最多 <code>HANDOVER_TIMEOUT</code>
            ）：
          </p>

          <ul>
            <li>
              <code>HandoverCommand</code>：從 <code>TargetToSourceTransparentContainer</code> 解析出 target
              gNB 的位址。
            </li>

            <li>
              <code>HandoverPreparationFailure</code>：handover 失敗，UE 留在本 gNB。
            </li>

            <li>
              逾時：送出 <code>HandoverCancel</code> 給 AMF，UE 留在本 gNB。例如，找不到 target gNB 的 AMF
              可能完全不會回應。
            </li>
          </ul>

          <p>
            NGAP dispatcher 只會將結果交給狀態為 <code>preparing</code> 的 UE（<code>findPreparingRanUe</code>
            ）。
          </p>
        </li>

        <li>
          <p>
            將 UE 的狀態設為 <code>handed out</code>，並透過 N1 將 handover command 送給 UE：
          </p>

          <CodeBlock
            lang="text"
            code={`handover command {"ranControlPlaneIp":"10.0.3.1","ranControlPlanePort":31413,"ranDataPlaneIp":"10.0.3.1","ranDataPlanePort":31414}`}
          />
        </li>

        <li>
          <p>
            等待 AMF 送來的 <code>UEContextReleaseCommand</code>（最多 <code>2 * HANDOVER_TIMEOUT</code>
            ）。NGAP dispatcher 會回覆 <code>UEContextReleaseComplete</code>，並將 cause 交給 handover：
            <code>successful-handover</code> 即完成 handover。接著在本地釋放該 UE。
          </p>
        </li>
      </ol>

      <p>
        步驟 4 與 5 與 Xn Handover 共用（<code>gnb/handover.go</code> 中的 <code>handOverUe</code>），差別在於
        Xn Handover 改為等待 target gNB 送來的 release。
      </p>

      <p>
        狀態為 <code>handed out</code> 的 UE 在其 N1 連線關閉後，仍會保留在 RAN UE 清單中，如此一來，在 UE
        移走之後才到達的 <code>UEContextReleaseCommand</code> 仍然找得到它。Handover 在最後會將其釋放。
      </p>

      <H3 id="at-target-gnb">Target gNB 端</H3>

      <ol>
        <li>
          <p>
            <code>gnb/n2Handover.go</code> 中的 <code>handoverRequestProcessor</code>：依據{' '}
            <code>HandoverRequest</code> 接納該 UE（<code>newIncomingHandoverUe</code>，與 Xn Handover
            共用）：
          </p>

          <ul>
            <li>
              AMF UE NGAP ID、UE security capabilities，以及來自 <code>HandoverRequestTransfer</code> 的 UL
              TEID。
            </li>

            <li>
              UE 由 <code>SourceToTargetTransparentContainer</code> 中的 mobile identity 識別。已由本 gNB
              服務、或已有進行中 handover 的 UE 會被拒絕。
            </li>

            <li>配置 RAN UE NGAP ID 與 DL TEID，並將該 UE 標記為 N2 Handover。</li>
          </ul>
        </li>

        <li>
          <p>
            將 UE 保留為 pending 狀態，並回覆 <code>HandoverRequestAcknowledge</code>，其中{' '}
            <code>HandoverRequestAcknowledgeTransfer</code> 帶有 DL TEID，
            <code>TargetToSourceTransparentContainer</code> 帶有 <code>HandoverCommand</code>。若無法接納該
            UE，則回覆 <code>HandoverFailure</code>。若 pending 的 UE 未在 <code>HANDOVER_TIMEOUT</code>{' '}
            內抵達，則會被釋放。
          </p>
        </li>

        <li>
          <p>
            <code>handleHandoverInConnection</code>：UE 以 <code>{'handover complete <imsi>'}</code> 連線到
            RAN 控制平面，pending 的 UE 即成為受服務的 UE。
          </p>
        </li>

        <li>
          <p>
            <code>processN2HandoverNotify</code>：將帶有本 gNB user location 的 <code>HandoverNotify</code>{' '}
            送給 AMF。Handover 在 target gNB 端即告完成，UE 照常受服務。
          </p>
        </li>
      </ol>

      <H2 id="at-ue">UE 端</H2>

      <p>
        UE 的行為與<A href="/doc-design-document/06-xn-handover/#at-ue">Xn Handover</A>相同：它並不知道
        handover 是經由 Xn 還是 N2。
      </p>

      <ol>
        <li>NR-DC 啟用時忽略此 command。</li>

        <li>
          連線到 target gNB 的 RAN 控制平面，並送出 <code>{'handover complete <imsi>'}</code>。
        </li>

        <li>連線到 target gNB 的 RAN 資料平面，並送出初始封包。</li>

        <li>切換到新的連線，並關閉與 source gNB 的連線。TUN 裝置與 PDU Session 會保留。</li>
      </ol>

      <H2 id="logs">Log</H2>

      <p>
        從 gNB-ho-1（<code>000314</code>）切換到 gNB-ho-2（<code>314314</code>）：
      </p>

      <ul>
        <li>
          <p>Source gNB：</p>

          <CodeBlock
            lang="text"
            code={`[INFO][GNB][NGAP] Processing UE imsi-208930000000001 N2 handover (source) to gNB 314314
[INFO][GNB][NGAP] Sent handover required of UE imsi-208930000000001 to AMF
[INFO][GNB][NGAP] Received handover command of UE imsi-208930000000001 from AMF
[INFO][GNB][NGAP] AMF accepted N2 handover of UE imsi-208930000000001, target control plane 10.0.3.1:31413, data plane 10.0.3.1:31414
[INFO][GNB][RAN] Sent handover command to UE imsi-208930000000001
[INFO][GNB][RAN] UE imsi-208930000000001 left by handover
[INFO][GNB][NGAP] UE imsi-208930000000001 handed over to target gNB over N2, local context released`}
          />
        </li>

        <li>
          <p>Target gNB：</p>

          <CodeBlock
            lang="text"
            code={`[INFO][GNB][NGAP] Accepted N2 handover request of UE imsi-208930000000001, RAN UE NGAP ID 1, DL TEID 00000001
[INFO][GNB][RAN] UE imsi-208930000000001 arrived by handover from 10.0.3.2:60450
[INFO][GNB][NGAP] Processing UE imsi-208930000000001 arrival by handover
[INFO][GNB][NGAP] Sent handover notify of UE imsi-208930000000001 to AMF, handover finished`}
          />
        </li>
      </ul>

      <H2 id="limitations">限制</H2>

      <ul>
        <li>
          不支援下行資料轉送，也不支援 RAN status transfer：SMF 會記錄{' '}
          <code>DL Forwarding Info not provision</code>，且不使用任何轉送通道。
        </li>

        <li>每個 UE 只有一個 PDU Session，與 free-ran-ue 其他部分相同。</li>

        <li>
          Handover 之後，UE 不會送出 Mobility Registration Update。Intra-AMF handover 不需要它；Inter-AMF
          handover 則可能需要，視核心網路而定。
        </li>

        <li>Inter-AMF handover 需要核心網路支援。開源的 free5GC AMF 僅支援 intra-AMF N2 Handover。</li>
      </ul>
    </>
  )
}
