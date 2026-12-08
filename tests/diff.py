import json,sys
def walk(a,b,p=''):
    if isinstance(a,dict) and isinstance(b,dict):
        for k in sorted(set(a)|set(b)): walk(a.get(k),b.get(k),p+'/'+str(k))
    elif isinstance(a,list) and isinstance(b,list) and len(a)==len(b) and not (a and isinstance(a[0],(int,float,str))):
        for i,(x,y) in enumerate(zip(a,b)): walk(x,y,p+'['+str(i)+']')
    elif a!=b: print(p, json.dumps(a)[:150], '=>', json.dumps(b)[:150])
A,B=json.load(open(sys.argv[1])),json.load(open(sys.argv[2]))
for k in A: print('##',k); walk(A[k],B[k])
