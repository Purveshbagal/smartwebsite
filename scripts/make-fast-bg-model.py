# Makes .models/birefnet-lite-fast.onnx from the original BiRefNet_lite ONNX model.
# The export spells out every deformable conv as huge Gather/Mul/Sum ops (GBs of RAM, very slow);
# this swaps each one for the native ONNX DeformConv op. Output is identical, ~10x faster.
# Usage: python scripts/make-fast-bg-model.py <original model.onnx> <output.onnx>
import onnx, sys
from onnx import helper, version_converter
src, out = sys.argv[1], sys.argv[2]
m = onnx.load(src)
m = version_converter.convert_version(m, 19)
g = m.graph
nodes = list(g.node)
byname = {n.name: n for n in nodes}
pres = sorted({n.name.split('atrous_conv/')[0] + 'atrous_conv/' for n in nodes if 'atrous_conv/' in n.name})
replace = {}
for p in pres:
    off = byname[p + 'offset_conv/Conv']
    grp = [n for n in nodes if n.name.startswith(p)]
    sig = [n for n in grp if n.op_type == 'Sigmoid']; assert len(sig) == 1
    mul = [n for n in grp if n.op_type == 'Mul' and sig[0].output[0] in n.input]; assert len(mul) == 1, p
    rc = byname[p + 'Conv']
    a = {x.name: helper.get_attribute_value(x) for x in off.attribute}
    dc = helper.make_node('DeformConv', [off.input[0], rc.input[1], off.output[0], '', mul[0].output[0]], [rc.output[0]],
                          name=p + 'DeformConv', kernel_shape=a['kernel_shape'], pads=a['pads'], strides=[1, 1], dilations=[1, 1], group=1, offset_group=1)
    replace[rc.name] = dc
new = [replace.get(n.name, n) for n in nodes]
# dead-code elimination
need = {o.name for o in g.output}
keep = []
for n in reversed(new):
    if any(o in need for o in n.output):
        keep.append(n); need.update(i for i in n.input if i)
keep.reverse()
del g.node[:]; g.node.extend(keep)
used = need
inits = [i for i in g.initializer if i.name in used]
del g.initializer[:]; g.initializer.extend(inits)
del g.value_info[:]
m.ir_version = 9
onnx.checker.check_model(m)
onnx.save(m, out)
print('groups', len(replace), 'nodes', len(nodes), '->', len(keep))
