// Fleet-wide log stream. Time-ordered story across a busy afternoon:
//  · normal training + inference operations through ~14:30
//  · llama-ft-42 OOM at 14:32 and its NCCL fallout
//  · vllm-prod p99 latency drift through the hour
//  · cluster-04 thermal + NCCL deadlock incident at ~15:10
//  · routine cluster ops (kubelet, scheduler, storage) interleaved throughout
//
// Each entry: { id, t (HH:MM:SS.mmm), level, source, message }. `level` is one
// of 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'CRIT'. `source` carries the emit-
// ting subsystem and a workload/rank/node tag where applicable.

export const LEVELS = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'CRIT']

export const logs = [
  // ---- 15:14 cluster-04 thermal & NCCL fallout (newest first) -------------
  { id: 'lg-0001', t: '15:14:38.512', level: 'CRIT',  source: 'nccl[r1-tune]',          message: 'NCCL: 4 ranks stalled · ring allreduce timeout 30s · ranks [12,13,14,15]' },
  { id: 'lg-0002', t: '15:14:32.118', level: 'ERROR', source: 'nvrm[h100-r04-07]',      message: 'NVRM: Xid (PCI:0000:5e:00): 79, GPU has fallen off the bus' },
  { id: 'lg-0003', t: '15:14:31.904', level: 'CRIT',  source: 'dcgm-exporter',          message: 'DCGM_FI_DEV_THERMAL_SLOWDOWN active on h100-r04-07 · GPU temp 92°C' },
  { id: 'lg-0004', t: '15:14:29.330', level: 'WARN',  source: 'kubelet[h100-r04-07]',   message: 'PLEG: pod r1-tune-7c4d unhealthy · restartCount=1' },
  { id: 'lg-0005', t: '15:14:18.661', level: 'WARN',  source: 'r1-tune[rank=13]',       message: 'allreduce step=4801 latency=8420ms (expected <500ms)' },
  { id: 'lg-0006', t: '15:14:02.221', level: 'INFO',  source: 'autoscaler',             message: 'Cordon requested for node h100-r04-07 · drain in 60s' },

  // ---- 15:08–15:13 cluster-04 power threshold breach ---------------------
  { id: 'lg-0007', t: '15:13:44.012', level: 'WARN',  source: 'power-controller',       message: 'Rack-04 draw 46.2 kW / 45.0 kW · 6 nodes degrading' },
  { id: 'lg-0008', t: '15:13:12.490', level: 'INFO',  source: 'scheduler',              message: 'Workload r1-tune scheduled · 4× A100 · cluster-04 · pod r1-tune-7c4d' },
  { id: 'lg-0009', t: '15:12:55.001', level: 'INFO',  source: 'vllm-prod[rank=0]',      message: 'Cache hit rate 78.4% · KV reuse ratio 0.91 · throughput 142 tok/s' },
  { id: 'lg-0010', t: '15:12:31.770', level: 'WARN',  source: 'vllm-prod',              message: 'p95 latency 320→610ms last 5m · tail breach SLO 400ms' },
  { id: 'lg-0011', t: '15:11:48.103', level: 'INFO',  source: 'kubelet[h100-r02-04]',   message: 'Pulled image nvcr.io/nvidia/tritonserver:24.07-py3 (3.8 GB)' },
  { id: 'lg-0012', t: '15:11:22.640', level: 'DEBUG', source: 'cuda-runtime',           message: 'cudaSetDevice(0) ok · ctx=0x55f8a3d40000' },
  { id: 'lg-0013', t: '15:10:59.215', level: 'INFO',  source: 'ingress-gateway',        message: '200 POST /v1/completions vllm-prod 184ms 4.2KB' },
  { id: 'lg-0014', t: '15:10:48.001', level: 'WARN',  source: 'rdma[h100-r04-02]',      message: 'ibv_modify_qp: link state IB_QP_RTR → IB_QP_ERR · retry 1/3' },
  { id: 'lg-0015', t: '15:10:18.444', level: 'INFO',  source: 'ingress-gateway',        message: '200 POST /v1/completions vllm-prod 162ms 3.9KB' },

  // ---- 14:50–15:09 cluster-04 NCCL deadlock prelude ----------------------
  { id: 'lg-0016', t: '15:09:55.789', level: 'WARN',  source: 'nccl[r1-tune]',          message: 'NCCL WARN: socket sendto: Connection reset by peer · rank=14' },
  { id: 'lg-0017', t: '15:09:22.110', level: 'INFO',  source: 'r1-tune[rank=0]',        message: 'Checkpoint saved · step=4800 · 12.4 GiB written to /ckpt/r1-tune' },
  { id: 'lg-0018', t: '15:08:01.560', level: 'INFO',  source: 'scheduler',              message: 'Auto-scaling: vllm-prod +1 replica · target replicas=5' },
  { id: 'lg-0019', t: '15:07:44.882', level: 'INFO',  source: 'vllm-prod[rank=2]',      message: 'token generation: prompt_tokens=412 gen_tokens=128 t=0.91s' },
  { id: 'lg-0020', t: '15:06:30.114', level: 'INFO',  source: 'embed-nightly',          message: 'Batch 412/2048 complete · 2× A100 · 5h12m elapsed' },
  { id: 'lg-0021', t: '15:05:55.001', level: 'DEBUG', source: 'cuda-driver',            message: 'cuMemAllocAsync 2.1 GiB on dev=0 stream=0x7f8b00' },
  { id: 'lg-0022', t: '15:05:10.330', level: 'WARN',  source: 'vllm-prod',              message: 'queue depth=42 · admission rate-limited · 200 → 180 rps' },
  { id: 'lg-0023', t: '15:04:48.000', level: 'INFO',  source: 'ingress-gateway',        message: '429 POST /v1/completions vllm-prod 18ms · rate_limited=true' },
  { id: 'lg-0024', t: '15:04:01.211', level: 'INFO',  source: 'kubelet[h100-r02-04]',   message: 'Started container triton-server · pid=18432' },
  { id: 'lg-0025', t: '15:03:55.499', level: 'INFO',  source: 'autoscaler',             message: 'Scale-up requested · vllm-prod · queue_depth>40 for 90s' },

  // ---- 14:32 llama-ft-42 OOM incident -----------------------------------
  { id: 'lg-0026', t: '14:35:48.001', level: 'INFO',  source: 'llama-ft-42[rank=0]',    message: 'forward pass step=1043 · loss=3.812 · resumed bs=32' },
  { id: 'lg-0027', t: '14:34:12.221', level: 'INFO',  source: 'llama-ft-42',            message: 'Resumed from checkpoint step=1000 · 4 ranks healthy' },
  { id: 'lg-0028', t: '14:33:55.114', level: 'INFO',  source: 'kubelet[h100-r01-03]',   message: 'Container llama-ft-42-rank-3 restartCount=1 · back to Running' },
  { id: 'lg-0029', t: '14:32:42.890', level: 'INFO',  source: 'coordinator',            message: 'Killing surviving ranks · awaiting checkpoint restart' },
  { id: 'lg-0030', t: '14:32:18.221', level: 'WARN',  source: 'nccl[llama-ft-42]',      message: 'NCCL timeout · ranks [3,5] unreachable for 12s' },
  { id: 'lg-0031', t: '14:32:08.001', level: 'CRIT',  source: 'llama-ft-42[rank=5]',    message: 'CUDA OOM: tried to allocate 2.10 GiB · 0 GiB free of 80.00 GiB' },
  { id: 'lg-0032', t: '14:32:07.998', level: 'CRIT',  source: 'llama-ft-42[rank=3]',    message: 'CUDA OOM: tried to allocate 2.10 GiB · 0 GiB free of 80.00 GiB' },
  { id: 'lg-0033', t: '14:32:04.512', level: 'WARN',  source: 'llama-ft-42[rank=3]',    message: 'mem_alloc=76.4 GiB / 80 GiB · approaching ceiling' },
  { id: 'lg-0034', t: '14:32:02.110', level: 'INFO',  source: 'llama-ft-42[rank=5]',    message: 'allreduce grad_norm=1.42 step=1043' },
  { id: 'lg-0035', t: '14:32:01.890', level: 'INFO',  source: 'llama-ft-42[rank=3]',    message: 'forward pass step=1043 · loss=3.214' },

  // ---- 14:25–14:31 normal training, batch tuner bump -------------------
  { id: 'lg-0036', t: '14:31:42.220', level: 'WARN',  source: 'training-tuner',         message: 'llama-ft-42: batch_size 32 → 48 (gradient_norm headroom 38%)' },
  { id: 'lg-0037', t: '14:30:55.118', level: 'INFO',  source: 'llama-ft-42[rank=2]',    message: 'allreduce p50=24ms p99=41ms over last 100 steps' },
  { id: 'lg-0038', t: '14:30:12.001', level: 'INFO',  source: 'llama-ft-42',            message: 'tokens/s 8421 · grad_norm 1.18 · lr=3.5e-5' },
  { id: 'lg-0039', t: '14:29:48.330', level: 'INFO',  source: 'storage[ceph-prod]',     message: 'PVC ckpt-llama bound · 4 TiB allocated' },
  { id: 'lg-0040', t: '14:28:55.011', level: 'INFO',  source: 'llama-ft-42[rank=0]',    message: 'Checkpoint saved · step=1000 · 14.2 GiB · /ckpt/llama-ft-42/0001000.safetensors' },

  // ---- 14:00–14:25 morning baseline ------------------------------------
  { id: 'lg-0041', t: '14:25:30.000', level: 'INFO',  source: 'vllm-prod[rank=0]',      message: 'startup: model qwen2.5-32b loaded · tp=4 · context=32k' },
  { id: 'lg-0042', t: '14:22:18.660', level: 'INFO',  source: 'scheduler',              message: 'embed-nightly: batch 0/2048 enqueued · 2× A100 cluster-03' },
  { id: 'lg-0043', t: '14:20:01.001', level: 'DEBUG', source: 'cuda-runtime',           message: 'cudaDeviceGetAttribute MAJOR=9 MINOR=0 (Hopper) on h100-r01-01' },
  { id: 'lg-0044', t: '14:18:48.221', level: 'INFO',  source: 'audit',                  message: 'user alex.k requested quota raise · 256 → 384 H100 on Provider A · granted' },
  { id: 'lg-0045', t: '14:17:55.001', level: 'INFO',  source: 'kubelet[h100-r01-01]',   message: 'NodeReady · 8 GPU · 768 GiB RAM · 96 vCPU' },
  { id: 'lg-0046', t: '14:15:33.330', level: 'INFO',  source: 'llama-ft-42',            message: 'Job started · 8× H100 acquired · cluster-01 · pod llama-ft-42-master' },
  { id: 'lg-0047', t: '14:14:01.000', level: 'INFO',  source: 'scheduler',              message: 'llama-ft-42 admitted · binpacking selected h100-r01-{01..04}' },
  { id: 'lg-0048', t: '14:12:48.118', level: 'WARN',  source: 'dcgm-exporter',          message: 'h100-r03-02 ECC SBE corrected count +12 since 12:00 (threshold 50/hr)' },
  { id: 'lg-0049', t: '14:10:33.660', level: 'INFO',  source: 'autoscaler',             message: 'Idle reclaim: 2 GPUs reclaimed from dev-sandbox after 12h idle' },
  { id: 'lg-0050', t: '14:08:55.000', level: 'INFO',  source: 'audit',                  message: 'export: audit log shipped to s3://serenity-audit/2026-05-22 · 14.2 GB' },
  { id: 'lg-0051', t: '14:06:30.220', level: 'INFO',  source: 'storage[ceph-prod]',    message: 'compaction completed · 8.4 GiB reclaimed across 12 pools' },
  { id: 'lg-0052', t: '14:04:12.001', level: 'DEBUG', source: 'dcgm-exporter',          message: 'scrape interval=10s · 152 GPUs · payload=18.4 KiB' },
  { id: 'lg-0053', t: '14:02:00.000', level: 'INFO',  source: 'health-check',           message: 'fleet heartbeat ok · 147/152 GPUs healthy · 5 degraded' },
  { id: 'lg-0054', t: '14:01:48.330', level: 'INFO',  source: 'kubelet[h100-r03-04]',   message: 'evicted pod dev-sandbox-7d (idle 12h) · grace=30s' },
  { id: 'lg-0055', t: '14:00:12.001', level: 'INFO',  source: 'embed-nightly',          message: 'Workload restart triggered · cron 14:00 · cluster-03' },
]
