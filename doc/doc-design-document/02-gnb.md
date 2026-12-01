# gNB (RAN)

> [!Note]
> The gNB (gNodeB) is a 5G base station that handles message transfer between the core network and User Equipment (UE). It serves as the radio access network node in 5G networks.

## Architecture Overview

![free-ran](../image/free-ran.png)

## Basic Connections

### Connections

The gNB (RAN) establishes four fundamental connections:

- **To Core Network:**

    - **Control Plane**: NGAP (Next Generation Application Protocol) with AMF (Access and Mobility Management Function)
    - **Data Plane**: GTP-U (GPRS Tunneling Protocol - User Plane) with UPF (User Plane Function)

- **To UE (User Equipment):**

    - **Control Plane**: NAS (Non-Access Stratum) signaling with UE
    - **Data Plane**: Raw packet transmission with UE over the radio interface

### Procedures

1. **NG Setup with AMF** (port: `38412`)

    - The gNB establishes a connection with the AMF to set up basic operational parameters and register itself with the core network.
    - This procedure includes exchanging supported features, served PLMNs (Public Land Mobile Networks), and TAC (Tracking Area Code) information.

2. **GTP Tunnel Establishment with UPF** (port: `2152`)

    - The gNB establishes GTP-U tunnels with the UPF for user data forwarding.
    - These tunnels are identified by TEID (Tunnel Endpoint Identifier) values for proper packet routing.

3. **UE Connection Management**

    Upon receiving a new UE control plane connection, the gNB initiates the following procedures:

    - **UE Registration**: Authenticates and registers the UE with the network
    - **PDU Session Establishment**: Creates data sessions for the UE's communication needs

4. **N2 Handover with AMF**

    - The gNB hands a UE over to another gNB through the AMF with `HandoverRequired` / `HandoverCommand` as the source gNB, and admits a UE with `HandoverRequest` / `HandoverRequestAcknowledge` / `HandoverNotify` as the target gNB. See [N2 Handover](07-n2-handover.md).

## Xn Interface

The Xn interface carries the gNB-to-gNB procedures of NR-DC and Xn handover. Each gNB listens on the Xn address of its YAML configuration:

```yaml
xnInterface:
  enable: true
  xnListenIp: "10.0.1.2" # Xn address of this gNB, which other gNBs dial
  xnListenPort: 31415
  xnDialIp: "10.0.1.3"   # only for static NR-DC: the secondary gNB
  xnDialPort: 31415
```

- `xnListenIp` / `xnListenPort` is required when Xn is enabled. It should be reachable from the other gNBs (not `0.0.0.0`), because the console hands it out as the Xn dial target.
- `xnDialIp` / `xnDialPort` is only required and used when `staticNrdc` is `true`. Static NR-DC is set up during PDU session establishment without any trigger, so the master gNB dials the secondary gNB from the configuration.
- Dynamic NR-DC and Xn handover never use `xnDialIp` / `xnDialPort`. The target gNB is carried by the API trigger (see [API](#api)).

### Transport

Every Xn procedure is one TCP round trip: the initiating gNB dials the peer, sends one `XnPdu`, waits up to 5 seconds for one `XnPdu` reply, and closes the connection (`xnRoundTrip` in `gnb/xn.go`).

```go
type XnPdu struct {
    ImsiLength uint16 // big-endian length of Imsi
    Imsi       string
    Data       []byte // NGAP message, or the procedure-specific reply
}
```

### Procedures

The listener dispatches on the NGAP message type in `Data` (`xnInterfaceProcessor` in `gnb/xn.go`):

| NGAP message | Procedure | Receiver |
| - | - | - |
| `PDUSessionResourceSetupRequest` | Static NR-DC setup | secondary gNB |
| `PDUSessionResourceModifyIndication` | Dynamic NR-DC activation / deactivation | secondary gNB |
| `PDUSessionResourceModifyConfirm` | Dynamic NR-DC activation: update the UL TEID of the XnUe | secondary gNB |
| `HandoverRequest` | Xn handover preparation | target gNB |
| `UEContextReleaseCommand` | Xn handover completion: release the UE at the source | source gNB |

For the two NR-DC setup requests (`PDUSessionResourceSetupRequest` and `PDUSessionResourceModifyIndication`), the secondary gNB replies a JSON envelope instead of a bare payload:

```go
type xnDcResponse struct {
    Data             []byte `json:"data"`                       // the procedure payload
    RanDataPlaneIp   string `json:"ranDataPlaneIp,omitempty"`   // the secondary gNB's RAN data plane,
    RanDataPlanePort int    `json:"ranDataPlanePort,omitempty"` // only when it accepts the UE
}
```

The master gNB keeps the RAN data plane address in the `RanUe` (`dcRanDataPlane`) and sends it to the UE in the `tunnel update` message, so the UE does not configure the secondary gNB.

### Xn peer of a UE

A procedure that takes several Xn round trips must reach the same peer every time, so the peer is bound to the `RanUe` (`xnPeer`):

- Dynamic NR-DC: the secondary gNB from the activation trigger is bound to the UE. The modify confirm and the later deactivation go to it, and it is cleared after deactivation. Once the secondary gNB has accepted the modify indication, the binding is kept even if the procedure fails later, because the secondary gNB holds an XnUe for the UE.
- Xn handover (target gNB): the source gNB advertises its Xn address in the handover request container (`sourceXnIp` / `sourceXnPort`). The target gNB binds it to the incoming UE to send the `UEContextReleaseCommand` back, and clears it when the handover finishes.
- Static NR-DC: at PDU session establishment no peer is bound, the configuration `xnDialIp` / `xnDialPort` is used. After NR-DC is turned off, turning it on again with `/api/gnb/ue/nrdc/target` binds the selected gNB, the same as dynamic NR-DC.

## UE types

- RanUe

    - Structure

        ```go
        type RanUe struct {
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
        }
        ```

    - Function

        RanUE is used to record all infomation about the UE controlled be gNB.

- XnUE

    - Struct

        ```go
        type XnUe struct {
            imsi string

            ulTeid []byte
            dlTeid []byte

            dataPlaneAddress *net.UDPAddr
        }
        ```

    - Function

        XnUE is used to record the infomation about the UE offload from master gNB. XnUE will only handle **data plane** message for forwarding the packets between core network and UE.

## API

The gNB serves an HTTP API for the console at `api.ip` / `api.port` of its configuration, under the prefix `/api/gnb`. The routes are defined in `initApiRoutes` of `gnb/gnb.go`. All bodies are JSON, and every response has a `message` field.

| Method | Path | Purpose |
| - | - | - |
| `GET` | `/api/gnb/info` | gNB information, RAN UEs, XnUEs and Xn interface |
| `GET` | `/api/gnb/xn` | Xn listen address of the gNB |
| `POST` | `/api/gnb/ue/nrdc` | Toggle NR-DC of a UE without a target |
| `POST` | `/api/gnb/ue/nrdc/target` | Toggle NR-DC of a UE with the secondary gNB as target |
| `POST` | `/api/gnb/ue/handover/target` | Xn handover of a UE to the target gNB |
| `POST` | `/api/gnb/ue/handover/n2` | N2 handover of a UE to the target gNB, through the AMF |

### `GET /api/gnb/info`

Returns the gNB information:

```json
{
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
}
```

`dialIp` / `dialPort` is the configuration `xnDialIp` / `xnDialPort`, empty when not configured. Only a static NR-DC gNB uses it.

`tac` is the TAC the gNB sent in its NG setup. Together with `gnbId` it identifies the gNB as the target of an N2 handover.

### `GET /api/gnb/xn`

Returns the Xn listen address, which another gNB uses as its Xn dial target:

```json
{
    "message": "Get gNB Xn interface successful",
    "xnInterface": { "enable": true, "listenIp": "10.0.1.3", "listenPort": 31415 }
}
```

### `POST /api/gnb/ue/nrdc`

Request:

```json
{ "imsi": "imsi-208930000000001" }
```

Toggles NR-DC of the UE without a target:

- NR-DC on: deactivate. The master gNB releases the secondary gNB bound to the UE.
- NR-DC off: only allowed on a static NR-DC gNB, which uses its configuration Xn peer. A dynamic NR-DC gNB rejects it with `400`, use `/api/gnb/ue/nrdc/target` instead.

| Status | Meaning |
| - | - |
| `200` | NR-DC toggled |
| `400` | Invalid body, or activation without a target on a dynamic NR-DC gNB |
| `409` | Another NR-DC modify of the UE is in progress |
| `404` | UE not found |
| `409` | UE is in handover |
| `500` | Modify procedure failed |

### `POST /api/gnb/ue/nrdc/target`

Request:

```json
{ "imsi": "imsi-208930000000001", "xnDialIp": "10.0.1.3", "xnDialPort": 31415 }
```

`xnDialIp` / `xnDialPort` is the Xn listen address of the secondary gNB (from its `/api/gnb/xn`).

- NR-DC off: activate with this secondary gNB, and bind it to the UE.
- NR-DC on: deactivate. The target must be the secondary gNB bound to the UE.

| Status | Meaning |
| - | - |
| `200` | NR-DC toggled |
| `400` | Invalid body or Xn dial target |
| `404` | UE not found |
| `409` | UE is in handover, another NR-DC modify of the UE is in progress, or deactivation targets another gNB than the bound secondary gNB |
| `500` | Modify procedure failed |

### `POST /api/gnb/ue/handover/target`

Request:

```json
{ "imsi": "imsi-208930000000001", "xnDialIp": "10.0.1.3", "xnDialPort": 31415 }
```

`xnDialIp` / `xnDialPort` is the Xn listen address of the target gNB (from its `/api/gnb/xn`). The UE must be in single connection, this gNB must not be a static NR-DC gNB, and Xn must be enabled on this gNB.

| Status | Meaning |
| - | - |
| `200` | Handover finished, the UE is released at this gNB |
| `400` | Invalid body or Xn dial target, Xn disabled, the UE is in NR-DC, or this gNB is a static NR-DC gNB |
| `404` | UE not found |
| `409` | UE is already in a handover |
| `500` | Handover failed |

### `POST /api/gnb/ue/handover/n2`

Request:

```json
{ "imsi": "imsi-208930000000001", "targetGnbId": "314314", "targetTac": "000001" }
```

`targetGnbId` (3 or 4 bytes of hex) and `targetTac` (3 bytes of hex) identify the target gNB, as it sent them in its NG setup (from its `/api/gnb/info`). The handover goes through the AMF, so Xn does not need to be enabled. The UE must be in single connection, and this gNB must not be a static NR-DC gNB. Whether the target gNB is served by the same AMF or another AMF is decided by the core network.

| Status | Meaning |
| - | - |
| `200` | Handover finished, the UE is released at this gNB |
| `400` | Invalid body, invalid target gNB ID or TAC, the target gNB is this gNB, the UE is in NR-DC, or this gNB is a static NR-DC gNB |
| `404` | UE not found |
| `409` | UE is already in a handover |
| `500` | Handover failed, e.g. handover preparation failure from the AMF or no handover command within `HANDOVER_TIMEOUT` |

### Console relay

The console does not talk to the Xn interface. Its API (prefix `/api/console`, JWT protected, see `console/openapi.yaml`) relays to the gNB API above, with the gNB API address (`ip` / `port`) in each request:

| Console API | gNB API |
| - | - |
| `POST /api/console/gnb/info` | `GET /api/gnb/info` |
| `POST /api/console/gnb/xn` | `GET /api/gnb/xn` |
| `POST /api/console/gnb/ue/nrdc` | `POST /api/gnb/ue/nrdc` |
| `POST /api/console/gnb/ue/nrdc/target` | `POST /api/gnb/ue/nrdc/target` |
| `POST /api/console/gnb/ue/handover/target` | `POST /api/gnb/ue/handover/target` |
| `POST /api/console/gnb/ue/handover/n2` | `POST /api/gnb/ue/handover/n2` |

For dynamic NR-DC and Xn handover, the frontend first gets the target gNB's Xn address with `/api/console/gnb/xn`, then passes it as `xnDialIp` / `xnDialPort` to the source gNB. For N2 handover, the frontend passes the target gNB's `gnbId` / `tac` from its gNB information as `targetGnbId` / `targetTac`.

## GTP Forwarding

The gNB implements GTP-U forwarding to handle user plane data between the UE and the core network. This includes:

- Encapsulation and decapsulation of user packets
- TEID-based routing

For more detailed information about GTP-U implementation, please refer to: [Userspace GTP-U](01-userspace-gtp-u.md)
