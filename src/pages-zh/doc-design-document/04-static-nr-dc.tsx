import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'Static NR-DC'

export default function Page() {
  return (
    <>
      <h1 id="static-nr-dc">Static NR-DC</h1>

      <Callout type="Note">
        <p>
          Static NR-DC 指的是 DC 功能（一個 PDU Session 中有兩條通道）會在
          <strong>PDU Session Establishment Procedure</strong>期間建立
        </p>
      </Callout>

      <H2 id="at-gnb">gNB 端</H2>

      <p>
        Static NR-DC 沒有觸發點：它在 PDU Session 建立期間就會設定好。因此 master gNB 會依照其設定檔中的{' '}
        <code>xnDialIp</code> / <code>xnDialPort</code> 連線到 secondary gNB，這兩個欄位只有在{' '}
        <code>staticNrdc</code> 為 <code>true</code> 時才需要設定。Dynamic NR-DC 與 Xn Handover 則是從 API
        取得 Xn 連線目標（請參考
        <A href="/doc-design-document/02-gnb/#xn-interface">Xn 介面</A>）。
      </p>

      <p>
        在設定 <code>staticNrdc: true</code> 的 gNB 上，每個新的 UE 一開始就會啟用 NR-DC。在 PDU Session
        Establishment 程序中，master gNB 收到 <code>PDUSessionResourceSetupRequest</code> 後，會透過 Xn
        介面將此請求轉送給 secondary gNB。
      </p>

      <p>master gNB 會從請求中取出第一個 UL TEID，secondary gNB 則取出第二個 UL TEID。</p>

      <ul>
        <li>
          <p>
            Master gNB（<code>gnb/ngapDispatcher.go</code> 中的 <code>pduSessionResourceSetupProcessor</code>
            ）：
          </p>

          <CodeBlock
            lang="go"
            code={`for _, item := range pduSessionResourceSetupRequestTransfer.ProtocolIEs.List {
    if item.ULNGUUPTNLInformation == nil {
        continue
    }
    if gtpTunnel, ok := item.ULNGUUPTNLInformation.Choice.(*ie.GTPTunnel); ok && gtpTunnel.GTPTEID != nil {
        ranUe.SetUlTeid(gtpTunnel.GTPTEID.Value)
    }
}

if ranUe.IsNrdcActivated() {
    var dcRanDataPlane *model.TunnelUpdate
    if qosFlowPerTNLInformationItem, dcRanDataPlane, err = g.xnPduSessionResourceSetupRequestTransfer(g.resolveXnPeer(ranUe.GetXnPeer()), ranUe.GetMobileIdentityIMSI(), ngapRaw); err == nil {
        ranUe.SetDcRanDataPlane(dcRanDataPlane)
    }
}`}
          />

          <p>
            Static NR-DC 的 UE 沒有綁定任何 Xn peer，因此 <code>resolveXnPeer</code> 會回傳設定檔中的{' '}
            <code>xnDialIp</code> / <code>xnDialPort</code>。
          </p>
        </li>

        <li>
          <p>
            Secondary gNB（<code>gnb/xn.go</code> 中的 <code>xnPduSessionResourceSetupProcessor</code>）：
          </p>

          <CodeBlock
            lang="go"
            code={`for _, item := range pduSessionResourceSetupRequestTransfer.ProtocolIEs.List {
    if item.AdditionalULNGUUPTNLInformation == nil || len(item.AdditionalULNGUUPTNLInformation.List) == 0 {
        continue
    }
    nguUpTnlInformation := item.AdditionalULNGUUPTNLInformation.List[0].NGUUPTNLInformation
    if nguUpTnlInformation == nil {
        continue
    }
    if gtpTunnel, ok := nguUpTnlInformation.Choice.(*ie.GTPTunnel); ok && gtpTunnel.GTPTEID != nil {
        xnUe.SetUlTeid(gtpTunnel.GTPTEID.Value)
    }
}`}
          />
        </li>
      </ul>

      <p>
        Secondary gNB 為 XnUe 配置 DL TEID，並從 <code>AdditionalULNGUUPTNLInformation.List[0]</code> 取出 UL
        TEID 後，會將自己的 DL TEID 格式化為 <code>QosFlowPerTNLInformationItem</code>，並放在{' '}
        <code>xnDcResponse</code> 封裝（<code>data</code>，其 RAN 資料平面位址則放在{' '}
        <code>ranDataPlaneIp</code> / <code>ranDataPlanePort</code>，請參考
        <A href="/doc-design-document/02-gnb/#xn-interface">Xn 介面</A>）中回覆給 master gNB：
      </p>

      <CodeBlock
        lang="go"
        code={`func buildDCQosFlowPerTNLInformationItem(dlTeid []byte, ranN3Ip string) ie.QosFlowPerTNLInformationItem {
    return ie.QosFlowPerTNLInformationItem{
        QosFlowPerTNLInformation: &ie.QosFlowPerTNLInformation{
            UPTransportLayerInformation: &ie.UPTransportLayerInformation{
                Choice: &ie.GTPTunnel{
                    GTPTEID:               &ie.GTPTEID{Value: dlTeid},
                    TransportLayerAddress: &ie.TransportLayerAddress{Value: ngapConvertIPAddressToNgap(ranN3Ip)},
                },
            },
            AssociatedQosFlowList: &ie.AssociatedQosFlowList{
                List: []ie.AssociatedQosFlowItem{
                    {QosFlowIdentifier: &ie.QosFlowIdentifier{Value: 1}},
                },
            },
        },
    }
}

dcQosFlowPerTNLInformationMarshal, err := ie.MarshalBinary(&dcQosFlowPerTNLInformationItem)
err = g.writeXnDcResponse(conn, imsi, dcQosFlowPerTNLInformationMarshal, true)`}
      />

      <p>
        Master gNB 收到回應後，會解碼該封裝（<code>parseXnDcResponse</code>），將 secondary gNB 的 RAN
        資料平面位址保存在 <code>RanUe</code> 中，並把該 item 放入{' '}
        <code>PDUSessionResourceSetupResponseTransfer</code> 的{' '}
        <code>AdditionalDLQosFlowPerTNLInformation</code>（<code>gnb/ngapBuilder.go</code> 中的{' '}
        <code>buildPduSessionResourceSetupResponseTransfer</code>），再將回應送回核心網路。
      </p>

      <p>
        核心網路端的實作請參考：
        <A href="https://free5gc.org/doc/NR-DC/nrdc/#reference">NR-DC 設計文件</A>。
      </p>

      <H2 id="at-ue">UE 端</H2>

      <p>UE 不需要設定 static NR-DC 或 secondary gNB。它一開始是單一連線，由 master gNB 開啟 NR-DC：</p>

      <ol>
        <li>
          <p>
            Secondary gNB 在回覆 <code>PDUSessionResourceSetupRequest</code> 的 Xn 訊息中提供其 RAN
            資料平面位址，master gNB 將其保存在 <code>RanUe</code> 中。
          </p>
        </li>

        <li>
          <p>
            當 UE 的初始封包抵達 master gNB 的資料平面時（<code>gnb/gnb.go</code> 中的{' '}
            <code>handleUeDataPlaneInitialPacket</code>），master gNB 會送出帶有該位址的{' '}
            <code>tunnel update</code> 訊息：
          </p>

          <CodeBlock
            lang="go"
            code={`if ranUe, ok := ue.(*RanUe); ok && g.staticNrdc && ranUe.IsNrdcActivated() {
    err := g.sendTunnelUpdate(ranUe, true)
}`}
          />

          <p>
            此訊息在初始封包之後才送出，因此絕不會與控制平面上的 NAS PDU Session Establishment Accept
            在同一次讀取中被一起讀到。
          </p>
        </li>

        <li>
          <p>
            UE 連線到 secondary gNB 的資料平面並開啟 NR-DC，方式與 dynamic NR-DC 相同。請參考
            <A href="/doc-design-document/05-dynamic-nr-dc/#at-ue">Dynamic NR-DC</A>。
          </p>
        </li>
      </ol>

      <p>
        PDU Session Establishment Accept 中的 QoS rule 指定了要走 secondary gNB 的 flow（
        <code>u.nrdc.specifiedFlow</code>）。在資料平面中，從 TUN 裝置讀取原始封包時，每個封包都會經過目的地
        IP 過濾。若封包符合該 flow，就會送往 secondary gNB；否則預設送往 master gNB。
      </p>

      <CodeBlock
        lang="go"
        code={`if util.IsIpInSpecifiedFlow(buffer, u.nrdc.specifiedFlow) {
    n, err := u.dcRanDataPlaneConn.Write(buffer)
} else {
    n, err := u.getRanDataPlaneConn().Write(buffer)
}`}
      />
    </>
  )
}
