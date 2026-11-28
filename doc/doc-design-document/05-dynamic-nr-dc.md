# Dynamic NR-DC

> [!Note]
> Dynamic NR-DC means the DC feature (two tunnels in one PDU Session) will be trigger **after** the initial PDU session establishment procedure.

## Trigger

Dynamic NR-DC is triggered from the console with the gNB API (see [gNB API](02-gnb.md#api)):

- Activation: `POST /api/gnb/ue/nrdc/target` with the Xn listen address of the secondary gNB as `xnDialIp` / `xnDialPort`. The console gets it from the secondary gNB's `GET /api/gnb/xn`, so no `xnDialIp` / `xnDialPort` is configured.
- Deactivation: `POST /api/gnb/ue/nrdc`. No target is needed.

Any gNB with Xn enabled can be the secondary gNB: on activation the secondary gNB gives its RAN data plane address in the Xn reply, and the master gNB passes it to the UE in the `tunnel update` message.

The master gNB binds the secondary gNB to the `RanUe` (`xnPeer`) on activation, so the modify confirm and the later deactivation reach the same secondary gNB. The binding is cleared after deactivation.

## At gNB

If gNB get the signal to modify the UE's tunnel, it will interact with secondary gNB for retrieving the second tunnel's info, like `TEID`.

- For master gNB:

    1. Build the target `PDUSessionResourceModifyIndicationTransfer` message.

        ```go
        pduSessionModifyIndicationTransfer, err := getPDUSessionResourceModifyIndicationTransfer(ranUe.GetDlTeid(), g.ranN3Ip, 1)
        ```

    2. Encapsulate into `PDUSessionResourceModifyIndication` NGAP message.

        ```go
        pduSessionModifyIndication, err := getPDUSessionResourceModifyIndication(ranUe.GetAmfUeId(), ranUe.GetRanUeId(), constant.PDU_SESSION_ID, pduSessionModifyIndicationTransfer)
        ```

    3. Interact with secondary gNB.

        ```go
        pduSessionModifyIndication, dcRanDataPlane, err = g.xnPduSessionResourceModifyIndication(xnPeer, ranUe.GetMobileIdentityIMSI(), pduSessionModifyIndication)
        ```

        This step will start communication with secondary gNB via Xn-interface. `xnPeer` is the secondary gNB bound to the UE. On activation, the reply also carries the secondary gNB's RAN data plane address (`dcRanDataPlane`), which is kept in the `RanUe`. An activation reply without it fails the procedure.

    4. Send the modify indication message to AMF for core network DC setup.

        ```go
        n, err := g.n2Conn.Write(pduSessionModifyIndication)
        ```

    5. On activation, receive the confirm message and transmit it to secondary gNB (on deactivation, the confirm is not forwarded)

        ```go
        _, err = g.xnPduSessionResourceModifyConfirm(g.resolveXnPeer(ranUe.GetXnPeer()), ranUe.GetMobileIdentityIMSI(), ngapRaw)
        ```

    6. Send tunnel update message to UE

        ```go
        err := g.sendTunnelUpdate(ranUe, !ranUe.IsNrdcActivated())
        ```

        - Activation: `tunnel update {"dcRanDataPlaneIp":"10.0.3.1","dcRanDataPlanePort":31414}`, with the secondary gNB's RAN data plane address.
        - Deactivation: `tunnel update`, without payload.

        This message is just designed by free-ran-ue, not followed 3GPP. The purpose of the message is letting UE update the data plane configuration.

- For secondary gNB:

    1. Receive the modify indication NGAP message and insert its tunnel's information. If an XnUe of the IMSI already exists, the indication is a deactivation: the XnUe is released and the message is returned unchanged.
    2. Receive the confirm NGAP message and update the uplink TEID.

    For more details implementation, please refer to: [xn.go](https://github.com/free-ran-ue/free-ran-ue/blob/main/gnb/xn.go)

## At UE

After master gNB finishing the modify procedure, it will send the `tunnel update` message to UE. Once UE received this message, it will update the data plane configuration (`updateDataPlane` in `ue/ue.go`). The UE does not configure the secondary gNB: the address comes from the message.

- Modify from non-DC to DC (`tunnel update` with payload):

    1. Parse the secondary gNB's RAN data plane address from the payload.

        ```go
        var tunnelUpdate model.TunnelUpdate
        err := json.Unmarshal([]byte(payload), &tunnelUpdate)
        u.nrdc.dcRanDataPlane = dcRanDataPlane{ip: tunnelUpdate.DcRanDataPlaneIp, port: tunnelUpdate.DcRanDataPlanePort}
        ```

    2. Dial the secondary gNB's data plane over UDP, and send the initial packet so the secondary gNB can bind the UDP address to the XnUe. `dcLocalDataPlaneIp` of the UE configuration is the local address of this connection.

        ```go
        conn, err := util.UdpDialWithOptionalLocalAddress(u.nrdc.dcRanDataPlane.ip, u.nrdc.dcRanDataPlane.port, u.nrdc.dcLocalDataPlaneIp)
        u.dcRanDataPlaneConn = conn

        _, err = u.dcRanDataPlaneConn.Write([]byte(constant.UE_DATA_PLANE_INITIAL_PACKET + " " + constant.UE_IMSI_PREFIX + u.supi))
        ```

    3. Start the data plane read for secondary gNB.

        ```go
        if !u.ignoreSetupTunnel {
            go u.readFromRanDataPlane(conn)
        }
        ```

    4. Set `u.nrdc.enable` to `true`.

- Modify from DC to non-DC (`tunnel update` without payload):

    1. Close the secondary gNB's data plane connection.

        ```go
        u.dcRanDataPlaneConn.Close()
        ```

    2. Set `u.nrdc.enable` to `false`.

A `tunnel update` that does not change the state (e.g. turning on while NR-DC is already on) is ignored.

The data plane handler splits the uplink traffic based on the `u.nrdc.enable` flag: with NR-DC, a packet that matches the QoS rule of the PDU session (`u.nrdc.specifiedFlow`) goes to the secondary gNB, and the others go to the master gNB.
