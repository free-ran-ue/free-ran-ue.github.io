import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'Dynamic NR-DC'

export default function Page() {
  return (
    <>
      <h1 id="dynamic-nr-dc">Dynamic NR-DC</h1>

      <Callout type="Note">
        <p>
          Dynamic NR-DC 指的是 DC 功能（一個 PDU Session 中有兩條通道）會在初始 PDU Session 建立程序
          <strong>之後</strong>才被觸發。
        </p>
      </Callout>

      <H2 id="trigger">觸發方式</H2>

      <p>
        Dynamic NR-DC 是由 console 透過 gNB API 觸發（請參考
        <A href="/doc-design-document/02-gnb/#api">gNB API</A>）：
      </p>

      <ul>
        <li>
          啟用：<code>POST /api/gnb/ue/nrdc/target</code>，並以 secondary gNB 的 Xn 監聽位址作為{' '}
          <code>xnDialIp</code> / <code>xnDialPort</code>。Console 會從 secondary gNB 的{' '}
          <code>GET /api/gnb/xn</code> 取得此位址，因此不需要設定 <code>xnDialIp</code> /{' '}
          <code>xnDialPort</code>。
        </li>

        <li>
          停用：<code>POST /api/gnb/ue/nrdc</code>。不需要指定目標。
        </li>
      </ul>

      <p>
        任何啟用 Xn 的 gNB 都可以作為 secondary gNB：啟用時，secondary gNB 會在 Xn 回覆中提供其 RAN
        資料平面位址，master gNB 再透過 <code>tunnel update</code> 訊息將其傳給 UE。
      </p>

      <p>
        Master gNB 在啟用時會將 secondary gNB 綁定到 <code>RanUe</code>（<code>xnPeer</code>），讓 modify
        confirm 以及之後的停用都能送到同一個 secondary gNB。停用之後即解除此綁定。
      </p>

      <H2 id="at-gnb">gNB 端</H2>

      <p>
        當 gNB 收到修改 UE 通道的訊號時，會與 secondary gNB 互動，以取得第二條通道的資訊，例如{' '}
        <code>TEID</code>。
      </p>

      <ul>
        <li>
          <p>Master gNB：</p>

          <ol>
            <li>
              <p>
                建立目標 <code>PDUSessionResourceModifyIndicationTransfer</code> 訊息。
              </p>

              <CodeBlock
                lang="go"
                code={`pduSessionModifyIndicationTransfer, err := getPDUSessionResourceModifyIndicationTransfer(ranUe.GetDlTeid(), g.ranN3Ip, 1)`}
              />
            </li>

            <li>
              <p>
                封裝成 <code>PDUSessionResourceModifyIndication</code> NGAP 訊息。
              </p>

              <CodeBlock
                lang="go"
                code={`pduSessionModifyIndication, err := getPDUSessionResourceModifyIndication(ranUe.GetAmfUeId(), ranUe.GetRanUeId(), constant.PDU_SESSION_ID, pduSessionModifyIndicationTransfer)`}
              />
            </li>

            <li>
              <p>與 secondary gNB 互動。</p>

              <CodeBlock
                lang="go"
                code={`pduSessionModifyIndication, dcRanDataPlane, err = g.xnPduSessionResourceModifyIndication(xnPeer, ranUe.GetMobileIdentityIMSI(), pduSessionModifyIndication)`}
              />

              <p>
                此步驟會透過 Xn 介面開始與 secondary gNB 通訊。<code>xnPeer</code> 是綁定到該 UE 的 secondary
                gNB。啟用時，回覆中也會帶有 secondary gNB 的 RAN 資料平面位址（<code>dcRanDataPlane</code>
                ），並保存在 <code>RanUe</code> 中。若啟用時的回覆沒有帶此位址，程序即失敗。
              </p>
            </li>

            <li>
              <p>將 modify indication 訊息送給 AMF，以進行核心網路端的 DC 設定。</p>

              <CodeBlock lang="go" code={`n, err := g.n2Conn.Write(pduSessionModifyIndication)`} />
            </li>

            <li>
              <p>啟用時，接收 confirm 訊息並轉送給 secondary gNB（停用時則不轉送 confirm）</p>

              <CodeBlock
                lang="go"
                code={`_, err = g.xnPduSessionResourceModifyConfirm(g.resolveXnPeer(ranUe.GetXnPeer()), ranUe.GetMobileIdentityIMSI(), ngapRaw)`}
              />
            </li>

            <li>
              <p>送出 tunnel update 訊息給 UE</p>

              <CodeBlock lang="go" code={`err := g.sendTunnelUpdate(ranUe, !ranUe.IsNrdcActivated())`} />

              <ul>
                <li>
                  啟用：
                  <code>{'tunnel update {"dcRanDataPlaneIp":"10.0.3.1","dcRanDataPlanePort":31414}'}</code>
                  ，帶有 secondary gNB 的 RAN 資料平面位址。
                </li>

                <li>
                  停用：<code>tunnel update</code>，不帶 payload。
                </li>
              </ul>

              <p>此訊息是 free-ran-ue 自行設計的，並非依循 3GPP。此訊息的目的是讓 UE 更新資料平面的設定。</p>
            </li>
          </ol>
        </li>

        <li>
          <p>Secondary gNB：</p>

          <ol>
            <li>
              接收 modify indication NGAP 訊息，並填入自己通道的資訊。若該 IMSI 的 XnUe 已存在，則此
              indication 代表停用：釋放該 XnUe，並原封不動地回傳訊息。
            </li>

            <li>接收 confirm NGAP 訊息並更新 uplink TEID。</li>
          </ol>

          <p>
            更多實作細節請參考：
            <A href="https://github.com/free-ran-ue/free-ran-ue/blob/main/gnb/xn.go">xn.go</A>
          </p>
        </li>
      </ul>

      <H2 id="at-ue">UE 端</H2>

      <p>
        Master gNB 完成 modify 程序後，會送出 <code>tunnel update</code> 訊息給 UE。UE
        收到此訊息後，會更新資料平面設定（<code>ue/ue.go</code> 中的 <code>updateDataPlane</code>）。UE
        不需要設定 secondary gNB：位址來自該訊息。
      </p>

      <ul>
        <li>
          <p>
            從非 DC 切換為 DC（帶 payload 的 <code>tunnel update</code>）：
          </p>

          <ol>
            <li>
              <p>從 payload 解析出 secondary gNB 的 RAN 資料平面位址。</p>

              <CodeBlock
                lang="go"
                code={`var tunnelUpdate model.TunnelUpdate
err := json.Unmarshal([]byte(payload), &tunnelUpdate)
u.nrdc.dcRanDataPlane = dcRanDataPlane{ip: tunnelUpdate.DcRanDataPlaneIp, port: tunnelUpdate.DcRanDataPlanePort}`}
              />
            </li>

            <li>
              <p>
                透過 UDP 連線到 secondary gNB 的資料平面，並送出初始封包，讓 secondary gNB 能將 UDP 位址綁定到
                XnUe。UE 設定檔中的 <code>dcLocalDataPlaneIp</code> 即為此連線的本地位址。
              </p>

              <CodeBlock
                lang="go"
                code={`conn, err := util.UdpDialWithOptionalLocalAddress(u.nrdc.dcRanDataPlane.ip, u.nrdc.dcRanDataPlane.port, u.nrdc.dcLocalDataPlaneIp)
u.dcRanDataPlaneConn = conn

_, err = u.dcRanDataPlaneConn.Write([]byte(constant.UE_DATA_PLANE_INITIAL_PACKET + " " + constant.UE_IMSI_PREFIX + u.supi))`}
              />
            </li>

            <li>
              <p>啟動 secondary gNB 的資料平面讀取。</p>

              <CodeBlock
                lang="go"
                code={`if !u.ignoreSetupTunnel {
    go u.readFromRanDataPlane(conn)
}`}
              />
            </li>

            <li>
              <p>
                將 <code>u.nrdc.enable</code> 設為 <code>true</code>。
              </p>
            </li>
          </ol>
        </li>

        <li>
          <p>
            從 DC 切換為非 DC（不帶 payload 的 <code>tunnel update</code>）：
          </p>

          <ol>
            <li>
              <p>關閉 secondary gNB 的資料平面連線。</p>

              <CodeBlock lang="go" code={`u.dcRanDataPlaneConn.Close()`} />
            </li>

            <li>
              <p>
                將 <code>u.nrdc.enable</code> 設為 <code>false</code>。
              </p>
            </li>
          </ol>
        </li>
      </ul>

      <p>
        不會改變狀態的 <code>tunnel update</code>（例如 NR-DC 已開啟時又要求開啟）會被忽略。
      </p>

      <p>
        資料平面處理程序會依據 <code>u.nrdc.enable</code> 旗標分流上行流量：在 NR-DC 下，符合 PDU Session QoS
        rule（<code>u.nrdc.specifiedFlow</code>）的封包會送往 secondary gNB，其餘則送往 master gNB。
      </p>
    </>
  )
}
