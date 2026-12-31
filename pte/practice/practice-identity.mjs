// The member list contains IDs and titles only. These pairs were checked
// against the bank. Use for practice exposure, never for looking up answers.
const aliases=new Map([
 ['ASQ-051477','ASQ-051005'],
 ['ASQ-051505','ASQ-051005'],
 ['ASQ-051196-p51-595','ASQ-051117'],
 ['WE-101075','WE-101063'],
 ['WE-101149','WE-101066'],
 ['FIB-W-081324','FIB-W-081208'],
 ['RO-061169','RO-061083'],
 ['RO-061262-p143-3085','RO-061262'],
 ['RO-061263-p143-3086','RO-061263'],
 ['RTS-221103','RTS-221069']
])
export const practiceId=id=>aliases.get(id)??id
