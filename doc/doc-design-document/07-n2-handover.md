# N2 Handover

> [!Note]
> N2 handover moves a single connection UE from the source gNB to the target gNB through the AMF (TS 23.502 4.9.1.3, TS 38.413 8.4). The gNBs do not talk to each other: the AMF prepares the target gNB, and the target gNB notifies the AMF when the UE arrives. The UE keeps its PDU session.

## Trigger

N2 handover is triggered from the console with the source gNB's API (see [gNB API](02-gnb.md#post-apignbuehandovern2)):

```text
POST /api/gnb/ue/handover/n2
{ "imsi": "imsi-208930000000001", "targetGnbId": "314314", "targetTac": "000001" }
```

`targetGnbId` / `targetTac` identify the target gNB to the AMF, so they must be the gNB ID and TAC the target gNB sent in its NG setup. The console takes them from the target gNB's `GET /api/gnb/info`.

The UE must be in single connection: a UE in NR-DC, or a UE on a static NR-DC gNB, is rejected. Xn does not need to be enabled.

### Xn or N2

The gNB does not decide between Xn and N2 handover, the trigger does: the console has an `Xn` and an `N2` button, and the gNB has one API for each. In the same environment both can be used, e.g. `config/gnb-ho-1.yaml` and `config/gnb-ho-2.yaml`.

The gNB also does not know whether the target gNB is served by the same AMF. The `HandoverRequired` only carries the target gNB ID and TAI, and the AMF finds the target gNB:

- Intra-AMF: the target gNB has an NG association with the same AMF.
- Inter-AMF: the target gNB is served by another AMF. The source AMF relays the handover to the target AMF with `Namf_Communication_CreateUEContext`. The RAN side messages are the same, only the core network differs.

## Procedure

```text
 UE            source gNB                    AMF                     target gNB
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
  |  release UE    |--------------------------->|                          |
```

Between the AMF and the SMF, the `HandoverRequiredTransfer` and the `HandoverRequestAcknowledgeTransfer` update the PDU session, and after `HandoverNotify` the SMF switches the downlink path to the target gNB's DL TEID.

### Transparent containers

The AMF passes the transparent containers as they are, so free-ran-ue uses them to carry its own JSON, the same as [Xn handover](06-xn-handover.md):

- `SourceToTargetTransparentContainer` (source → target gNB): the UE's mobile identity, so the target gNB knows which UE is coming.

    ```go
    type handoverContainer struct {
        MobileIdentity5GS string `json:"mobileIdentity5GS"`

        // only set by Xn handover
        SourceXnIp   string `json:"sourceXnIp,omitempty"`
        SourceXnPort int    `json:"sourceXnPort,omitempty"`
    }
    ```

- `TargetToSourceTransparentContainer` (target → source gNB): the `HandoverCommand` with the target gNB's RAN control plane and data plane addresses, which the source gNB sends to the UE.

### At source gNB

`processUeN2HandoverOut` in `gnb/n2Handover.go`:

1. Move the UE to handover state `preparing`, so a second handover or an NR-DC modify of the UE is rejected.
2. Send the `HandoverRequired` to the AMF:

    - `TargetID`: `TargetRANNodeID` with the target gNB ID and the selected TAI (this gNB's PLMN and the target TAC).
    - `PDUSessionResourceListHORqd`: the PDU session with an empty `HandoverRequiredTransfer`. The target gNB does not take downlink data forwarding.
    - `SourceToTargetTransparentContainer`: the mobile identity of the UE.

3. Wait for the result from the AMF on the UE's `handoverCommandChan` (up to `HANDOVER_TIMEOUT`):

    - `HandoverCommand`: parse the target gNB's addresses from the `TargetToSourceTransparentContainer`.
    - `HandoverPreparationFailure`: the handover fails, and the UE stays at this gNB.
    - Timeout: send `HandoverCancel` to the AMF, and the UE stays at this gNB. For example, an AMF that cannot find the target gNB may not answer at all.

    The NGAP dispatcher delivers the result only to a UE in state `preparing` (`findPreparingRanUe`).

4. Move the UE to state `handed out`, and send the handover command to the UE over N1:

    ```text
    handover command {"ranControlPlaneIp":"10.0.3.1","ranControlPlanePort":31413,"ranDataPlaneIp":"10.0.3.1","ranDataPlanePort":31414}
    ```

5. Wait for the `UEContextReleaseCommand` from the AMF (up to `2 * HANDOVER_TIMEOUT`). The NGAP dispatcher replies `UEContextReleaseComplete`, and passes the cause to the handover: `successful-handover` finishes it. Then the UE is released locally.

Steps 4 and 5 are shared with Xn handover (`handOverUe` in `gnb/handover.go`), which waits for the release from the target gNB instead.

A UE in state `handed out` is kept in the RAN UE list after its N1 connection is closed, so the `UEContextReleaseCommand` that comes after the UE has moved can still find it. The handover releases it at the end.

### At target gNB

1. `handoverRequestProcessor` in `gnb/n2Handover.go`: admit the UE from the `HandoverRequest` (`newIncomingHandoverUe`, shared with Xn handover):

    - AMF UE NGAP ID, UE security capabilities, and the UL TEID from the `HandoverRequestTransfer`.
    - The UE is identified by the mobile identity in the `SourceToTargetTransparentContainer`. A UE already served by this gNB or with a pending handover is rejected.
    - Allocate a RAN UE NGAP ID and a DL TEID, and mark the UE as an N2 handover.

2. Keep the UE as pending, and reply the `HandoverRequestAcknowledge` with the DL TEID in the `HandoverRequestAcknowledgeTransfer` and the `HandoverCommand` in the `TargetToSourceTransparentContainer`. If the UE cannot be admitted, reply `HandoverFailure`. A pending UE that does not arrive within `HANDOVER_TIMEOUT` is released.
3. `handleHandoverInConnection`: the UE connects to the RAN control plane with `handover complete <imsi>`, and the pending UE becomes a served UE.
4. `processN2HandoverNotify`: send the `HandoverNotify` with the user location of this gNB to the AMF. The handover is finished at the target gNB, and the UE is served as usual.

## At UE

The UE does the same as in [Xn handover](06-xn-handover.md#at-ue): it does not know whether the handover goes over Xn or N2.

1. Ignore the command when NR-DC is enabled.
2. Dial the target gNB's RAN control plane and send `handover complete <imsi>`.
3. Dial the target gNB's RAN data plane and send the initial packet.
4. Switch to the new connections and close the ones to the source gNB. The TUN device and the PDU session are kept.

## Logs

Handover from gNB-ho-1 (`000314`) to gNB-ho-2 (`314314`):

- Source gNB:

    ```text
    [INFO][GNB][NGAP] Processing UE imsi-208930000000001 N2 handover (source) to gNB 314314
    [INFO][GNB][NGAP] Sent handover required of UE imsi-208930000000001 to AMF
    [INFO][GNB][NGAP] Received handover command of UE imsi-208930000000001 from AMF
    [INFO][GNB][NGAP] AMF accepted N2 handover of UE imsi-208930000000001, target control plane 10.0.3.1:31413, data plane 10.0.3.1:31414
    [INFO][GNB][RAN] Sent handover command to UE imsi-208930000000001
    [INFO][GNB][RAN] UE imsi-208930000000001 left by handover
    [INFO][GNB][NGAP] UE imsi-208930000000001 handed over to target gNB over N2, local context released
    ```

- Target gNB:

    ```text
    [INFO][GNB][NGAP] Accepted N2 handover request of UE imsi-208930000000001, RAN UE NGAP ID 1, DL TEID 00000001
    [INFO][GNB][RAN] UE imsi-208930000000001 arrived by handover from 10.0.3.2:60450
    [INFO][GNB][NGAP] Processing UE imsi-208930000000001 arrival by handover
    [INFO][GNB][NGAP] Sent handover notify of UE imsi-208930000000001 to AMF, handover finished
    ```

## Limitations

- No downlink data forwarding and no RAN status transfer: the SMF logs `DL Forwarding Info not provision` and uses no forwarding tunnel.
- One PDU session per UE, the same as the rest of free-ran-ue.
- The UE does not send a Mobility Registration Update after the handover. An intra-AMF handover does not need it. An inter-AMF handover may need it, depending on the core network.
- Inter-AMF handover needs a core network that supports it. The open-source free5GC AMF supports intra-AMF N2 handover only.
