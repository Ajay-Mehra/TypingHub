import {customTestPayload} from '../customTestPayload';
test('invalid stored data cannot crash trim or create a negative/infinite timer',()=>{
 for(const item of [null,[],{}, {passage:12},{passage:'  '}])expect(customTestPayload(item)).toBeNull();
 for(const duration of [-60,0,Infinity,NaN,'600',3601])expect(customTestPayload({passage:'My own text.',duration})?.duration).toBe(300);
 expect(customTestPayload({passage:' My own text. ',duration:600,hindiKeyboard:'invalid',isHindi:true})).toEqual({passage:'My own text.',duration:600,hindiKeyboard:'remington',isHindi:false});
 expect(customTestPayload({passage:'यह अपना अभ्यास पाठ है।',duration:900,hindiKeyboard:'krutidev'})?.isHindi).toBe(true);
});
