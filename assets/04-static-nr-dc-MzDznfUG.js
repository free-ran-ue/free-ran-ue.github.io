import{i as e,m as t,n,o as r,r as i}from"./index-A9mx-xxU.js";var a=t(),o=`Static NR-DC`;function s(){return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`h1`,{id:`static-nr-dc`,children:`Static NR-DC`}),(0,a.jsx)(i,{type:`Note`,children:(0,a.jsxs)(`p`,{children:[`Static NR-DC 指的是 DC 功能（一個 PDU Session 中有兩條通道）會在`,(0,a.jsx)(`strong`,{children:`PDU Session Establishment Procedure`}),`期間建立`]})}),(0,a.jsx)(r,{id:`at-gnb`,children:`gNB 端`}),(0,a.jsxs)(`p`,{children:[`Static NR-DC 沒有觸發點：它在 PDU Session 建立期間就會設定好。因此 master gNB 會依照其設定檔中的`,` `,(0,a.jsx)(`code`,{children:`xnDialIp`}),` / `,(0,a.jsx)(`code`,{children:`xnDialPort`}),` 連線到 secondary gNB，這兩個欄位只有在`,` `,(0,a.jsx)(`code`,{children:`staticNrdc`}),` 為 `,(0,a.jsx)(`code`,{children:`true`}),` 時才需要設定。Dynamic NR-DC 與 Xn Handover 則是從 API 取得 Xn 連線目標（請參考`,(0,a.jsx)(n,{href:`/doc-design-document/02-gnb/#xn-interface`,children:`Xn 介面`}),`）。`]}),(0,a.jsxs)(`p`,{children:[`在設定 `,(0,a.jsx)(`code`,{children:`staticNrdc: true`}),` 的 gNB 上，每個新的 UE 一開始就會啟用 NR-DC。在 PDU Session Establishment 程序中，master gNB 收到 `,(0,a.jsx)(`code`,{children:`PDUSessionResourceSetupRequest`}),` 後，會透過 Xn 介面將此請求轉送給 secondary gNB。`]}),(0,a.jsx)(`p`,{children:`master gNB 會從請求中取出第一個 UL TEID，secondary gNB 則取出第二個 UL TEID。`}),(0,a.jsxs)(`ul`,{children:[(0,a.jsxs)(`li`,{children:[(0,a.jsxs)(`p`,{children:[`Master gNB（`,(0,a.jsx)(`code`,{children:`gnb/ngapDispatcher.go`}),` 中的 `,(0,a.jsx)(`code`,{children:`pduSessionResourceSetupProcessor`}),`）：`]}),(0,a.jsx)(e,{lang:`go`,code:`for _, item := range pduSessionResourceSetupRequestTransfer.ProtocolIEs.List {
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
}`}),(0,a.jsxs)(`p`,{children:[`Static NR-DC 的 UE 沒有綁定任何 Xn peer，因此 `,(0,a.jsx)(`code`,{children:`resolveXnPeer`}),` 會回傳設定檔中的`,` `,(0,a.jsx)(`code`,{children:`xnDialIp`}),` / `,(0,a.jsx)(`code`,{children:`xnDialPort`}),`。`]})]}),(0,a.jsxs)(`li`,{children:[(0,a.jsxs)(`p`,{children:[`Secondary gNB（`,(0,a.jsx)(`code`,{children:`gnb/xn.go`}),` 中的 `,(0,a.jsx)(`code`,{children:`xnPduSessionResourceSetupProcessor`}),`）：`]}),(0,a.jsx)(e,{lang:`go`,code:`for _, item := range pduSessionResourceSetupRequestTransfer.ProtocolIEs.List {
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
}`})]})]}),(0,a.jsxs)(`p`,{children:[`Secondary gNB 為 XnUe 配置 DL TEID，並從 `,(0,a.jsx)(`code`,{children:`AdditionalULNGUUPTNLInformation.List[0]`}),` 取出 UL TEID 後，會將自己的 DL TEID 格式化為 `,(0,a.jsx)(`code`,{children:`QosFlowPerTNLInformationItem`}),`，並放在`,` `,(0,a.jsx)(`code`,{children:`xnDcResponse`}),` 封裝（`,(0,a.jsx)(`code`,{children:`data`}),`，其 RAN 資料平面位址則放在`,` `,(0,a.jsx)(`code`,{children:`ranDataPlaneIp`}),` / `,(0,a.jsx)(`code`,{children:`ranDataPlanePort`}),`，請參考`,(0,a.jsx)(n,{href:`/doc-design-document/02-gnb/#xn-interface`,children:`Xn 介面`}),`）中回覆給 master gNB：`]}),(0,a.jsx)(e,{lang:`go`,code:`func buildDCQosFlowPerTNLInformationItem(dlTeid []byte, ranN3Ip string) ie.QosFlowPerTNLInformationItem {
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
err = g.writeXnDcResponse(conn, imsi, dcQosFlowPerTNLInformationMarshal, true)`}),(0,a.jsxs)(`p`,{children:[`Master gNB 收到回應後，會解碼該封裝（`,(0,a.jsx)(`code`,{children:`parseXnDcResponse`}),`），將 secondary gNB 的 RAN 資料平面位址保存在 `,(0,a.jsx)(`code`,{children:`RanUe`}),` 中，並把該 item 放入`,` `,(0,a.jsx)(`code`,{children:`PDUSessionResourceSetupResponseTransfer`}),` 的`,` `,(0,a.jsx)(`code`,{children:`AdditionalDLQosFlowPerTNLInformation`}),`（`,(0,a.jsx)(`code`,{children:`gnb/ngapBuilder.go`}),` 中的`,` `,(0,a.jsx)(`code`,{children:`buildPduSessionResourceSetupResponseTransfer`}),`），再將回應送回核心網路。`]}),(0,a.jsxs)(`p`,{children:[`核心網路端的實作請參考：`,(0,a.jsx)(n,{href:`https://free5gc.org/doc/NR-DC/nrdc/#reference`,children:`NR-DC 設計文件`}),`。`]}),(0,a.jsx)(r,{id:`at-ue`,children:`UE 端`}),(0,a.jsx)(`p`,{children:`UE 不需要設定 static NR-DC 或 secondary gNB。它一開始是單一連線，由 master gNB 開啟 NR-DC：`}),(0,a.jsxs)(`ol`,{children:[(0,a.jsx)(`li`,{children:(0,a.jsxs)(`p`,{children:[`Secondary gNB 在回覆 `,(0,a.jsx)(`code`,{children:`PDUSessionResourceSetupRequest`}),` 的 Xn 訊息中提供其 RAN 資料平面位址，master gNB 將其保存在 `,(0,a.jsx)(`code`,{children:`RanUe`}),` 中。`]})}),(0,a.jsxs)(`li`,{children:[(0,a.jsxs)(`p`,{children:[`當 UE 的初始封包抵達 master gNB 的資料平面時（`,(0,a.jsx)(`code`,{children:`gnb/gnb.go`}),` 中的`,` `,(0,a.jsx)(`code`,{children:`handleUeDataPlaneInitialPacket`}),`），master gNB 會送出帶有該位址的`,` `,(0,a.jsx)(`code`,{children:`tunnel update`}),` 訊息：`]}),(0,a.jsx)(e,{lang:`go`,code:`if ranUe, ok := ue.(*RanUe); ok && g.staticNrdc && ranUe.IsNrdcActivated() {
    err := g.sendTunnelUpdate(ranUe, true)
}`}),(0,a.jsx)(`p`,{children:`此訊息在初始封包之後才送出，因此絕不會與控制平面上的 NAS PDU Session Establishment Accept 在同一次讀取中被一起讀到。`})]}),(0,a.jsx)(`li`,{children:(0,a.jsxs)(`p`,{children:[`UE 連線到 secondary gNB 的資料平面並開啟 NR-DC，方式與 dynamic NR-DC 相同。請參考`,(0,a.jsx)(n,{href:`/doc-design-document/05-dynamic-nr-dc/#at-ue`,children:`Dynamic NR-DC`}),`。`]})})]}),(0,a.jsxs)(`p`,{children:[`PDU Session Establishment Accept 中的 QoS rule 指定了要走 secondary gNB 的 flow（`,(0,a.jsx)(`code`,{children:`u.nrdc.specifiedFlow`}),`）。在資料平面中，從 TUN 裝置讀取原始封包時，每個封包都會經過目的地 IP 過濾。若封包符合該 flow，就會送往 secondary gNB；否則預設送往 master gNB。`]}),(0,a.jsx)(e,{lang:`go`,code:`if util.IsIpInSpecifiedFlow(buffer, u.nrdc.specifiedFlow) {
    n, err := u.dcRanDataPlaneConn.Write(buffer)
} else {
    n, err := u.getRanDataPlaneConn().Write(buffer)
}`})]})}export{s as default,o as title};