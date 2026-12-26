"""Problems written the way people describe them. want = guide title, or null when no guide covers it."""
import json
from pathlib import Path
TUNE = [
("wifi keeps dropping since i changed my password", "Connect to the office Wi-Fi"),
("i cant remember my login", "Reset a forgotten password"),
("got a new iphone and the approve prompt still goes to the old one", "Move your approval app to a new phone"),
("blue screen wants a 48 digit number", "Laptop asks for a disk recovery key at startup"),
("nothing comes out when i print", "Printer shows offline or jobs stay in the queue"),
("external display stays black", "Second monitor is not detected"),
("nobody can hear me on calls", "No sound or microphone in video calls"),
("deleted a spreadsheet by accident", "Recover a deleted file"),
("my computer takes forever to do anything", "Laptop is very slow"),
("weird email asking me to click a link about my salary", "Report a suspicious email"),
("going on holiday next week and want people to know", "Set an out-of-office reply"),
("someone is joining my team on monday", "Set up a computer for a new starter"),
("the coffee machine on floor 2 is broken", None),
("how do i claim travel expenses", None),
("my badge does not open the parking gate", None),
("the projector lamp needs replacing", None),
]
TEST = [
("want to read work mail on my mobile", "Set up work email on your phone"),
("cannot reach internal pages even though vpn says connected", "VPN connects but no internal site opens"),
("need to work from home tomorrow and open the finance system", "Set up the VPN to work from home"),
("my phone was stolen and i cannot sign in without the code", "Reset two-step sign-in when the old phone is lost"),
("account is locked, too many wrong tries", "Unlock an account after too many sign-in attempts"),
("laptop battery dead and it will not start", "Laptop does not turn on or charge"),
("how do i use the copier on the third floor from my pc", "Add a printer to your computer"),
("customers say they never got my message", "Email is not arriving or not sending"),
("our team needs one address everyone can answer from", "Create a shared mailbox for a team"),
("the whole project folder is gone from the shared drive", "Restore a shared folder from backup"),
("i need to see the marketing team's files", "Get access to a shared folder"),
("where can i download the pdf editor", "Install approved software"),
("i need a design program that is not on the list", "Install software that is not in the portal"),
("excel says my subscription is not active", "Assign or remove an office suite licence"),
("a colleague resigned, what happens to the laptop and mailbox", "Close the account of someone who left"),
("start the call on the big screen in the conference room", "Join a video meeting from a meeting room"),
("want an older version of my report back", "Recover a deleted file"),
("i typed my password into a fake page", "Report a suspicious email"),
("the air conditioning in our room is too cold", None),
("how many vacation days do i have left", None),
("i want to change my bank details for payroll", None),
("the lift is stuck", None),
("can i order a standing desk", None),
("our website shows an error to customers", None),
]
here = Path(__file__).parent
for name, cases in (("tune", TUNE), ("test", TEST)):
    (here / f"{name}.json").write_text(json.dumps([{"problem": p, "want": w} for p, w in cases], indent=1), encoding="utf-8")
