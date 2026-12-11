import { A, Callout, H2, H3, Img, Table } from '@/components/doc'
import img0 from '@/assets/images/free-ue.png'

export const title = 'UE'

export default function Page() {
  return (
    <>
      <h1 id="ue">UE</h1>

      <Callout type="Note">
        <p>UE 扮演終端裝置的角色，例如手機或 IoT 裝置。</p>
      </Callout>

      <H2 id="architecture-overview">架構概觀</H2>

      <p>
        <Img src={img0} alt="free-ue" />
      </p>

      <H2 id="basic-connections">基本連線</H2>

      <H3 id="connections">連線</H3>

      <p>UE 到 gNB 之間會有兩條連線：</p>

      <ul>
        <li>
          <strong>控制平面</strong>（TCP，<code>ranControlPlaneIp</code> / <code>ranControlPlanePort</code>
          ）：承載註冊、認證、session 管理與取消註冊所用的 NAS 訊息，以及來自 gNB 的 free-ran-ue 訊息（請參閱
          <A href="#messages-from-gnb">來自 gNB 的訊息</A>）。
        </li>

        <li>
          <strong>資料平面</strong>（UDP，<code>ranDataPlaneIp</code> / <code>ranDataPlanePort</code>）： 承載
          PDU Session 的原始 IP 封包。第一個封包為 <code>{'initial packet imsi-<SUPI>'}</code>，讓 gNB 能將該
          UDP 位址綁定到此 UE。
        </li>
      </ul>

      <p>
        開啟 NR-DC 時，UE 會多一條連到 Secondary gNB 的資料平面連線。其位址由 Master gNB 透過{' '}
        <code>tunnel update</code> 訊息提供；設定檔中只有這條連線可選的本地 IP（
        <code>nrdc.dcLocalDataPlaneIp</code>）。
      </p>

      <H3 id="procedures">流程</H3>

      <p>
        <code>ue/ue.go</code> 中的 <code>Start</code>：
      </p>

      <ol>
        <li>連線到 gNB 的控制平面。</li>

        <li>
          UE 註冊：送往 gNB 的第一個訊息是 NAS Registration Request。UE 依序完成認證與 security
          mode，接著完成註冊。
        </li>

        <li>
          PDU Session Establishment：UE 從 PDU Session Establishment Accept 中取得自己的 IP 位址與 QoS rule。
        </li>

        <li>
          連線到 gNB 的資料平面，並送出 initial packet。Secondary gNB 的資料平面要等到之後 Master gNB 送出{' '}
          <code>{'tunnel update {...}'}</code> 時才會連線。
        </li>

        <li>
          以 UE IP 啟動 TUN 裝置（<code>ueTunnelDevice</code>）。當 <code>ignoreSetupTunnel</code> 為{' '}
          <code>true</code> 時會略過此步驟。
        </li>

        <li>開始在控制平面上等待 gNB 訊息，並啟動資料平面的處理程序。</li>
      </ol>

      <p>
        <code>Stop</code> 會將 UE 取消註冊、關閉 TUN 裝置並關閉所有連線。
      </p>

      <H2 id="messages-from-gnb">來自 gNB 的訊息</H2>

      <p>
        除了 NAS 之外，gNB 也會透過控制平面送出 free-ran-ue 訊息給 UE。這些訊息由 free-ran-ue 自行設計，並非
        3GPP 定義（見 <code>ue/ue.go</code> 中的 <code>waitForRanMessage</code>）：
      </p>

      <Table>
        <thead>
          <tr>
            <th>訊息</th>
            <th>用途</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <code>{'tunnel update {...}'}</code>
            </td>
            <td>
              開啟 NR-DC。JSON 內容為 Secondary gNB 的 RAN 資料平面位址，UE 會連線到該位址，請參閱{' '}
              <A href="/doc-design-document/05-dynamic-nr-dc/#at-ue">Dynamic NR-DC</A>。
            </td>
          </tr>

          <tr>
            <td>
              <code>tunnel update</code>
            </td>
            <td>關閉 NR-DC。UE 會中斷與 Secondary gNB 資料平面的連線。</td>
          </tr>

          <tr>
            <td>
              <code>{'handover command {...}'}</code>
            </td>
            <td>
              Xn 或 N2 handover。JSON 內容為目標 gNB 的 RAN 控制平面與資料平面位址，請參閱{' '}
              <A href="/doc-design-document/06-xn-handover/#at-ue">Xn Handover</A> 與{' '}
              <A href="/doc-design-document/07-n2-handover/#at-ue">N2 Handover</A>。
            </td>
          </tr>
        </tbody>
      </Table>

      <H2 id="nr-dc">NR-DC</H2>

      <p>
        啟用 NR-DC 時，上行封包會依目的 IP 分流：符合 PDU Session QoS rule 的封包（例如{' '}
        <code>1.1.1.1/32</code>）會送往 Secondary gNB，其餘則送往 Master gNB。來自兩個 gNB
        的下行封包都會寫入同一個 TUN 裝置。
      </p>

      <p>UE 一律以單一連線啟動，且兩種情況都使用相同的 UE 設定檔，由 Master gNB 決定：</p>

      <ul>
        <li>
          Static NR-DC：UE 連上 Master gNB 的資料平面後，Master gNB 會立即送出{' '}
          <code>{'tunnel update {...}'}</code>。請參閱{' '}
          <A href="/doc-design-document/04-static-nr-dc/#at-ue">Static NR-DC</A>。
        </li>

        <li>
          Dynamic NR-DC：當從 console 開啟／關閉 DC 時，Master gNB 會送出 <code>{'tunnel update {...}'}</code>{' '}
          ／<code>tunnel update</code>。請參閱{' '}
          <A href="/doc-design-document/05-dynamic-nr-dc/#at-ue">Dynamic NR-DC</A>。
        </li>
      </ul>

      <H2 id="gtp-u">GTP-U</H2>

      <p>
        在 <code>free-ran-ue</code> 中，UE 不會參與任何 GTP 流程，所有 GTP 流程都在 gNB 處理。
      </p>

      <p>
        關於 GTP-U 實作的更多細節，請參閱：
        <A href="/doc-design-document/01-userspace-gtp-u/">Userspace GTP-U</A>
      </p>
    </>
  )
}
