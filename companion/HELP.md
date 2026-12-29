# Extron DXP

Controls Extron DXP matrix switchers over Telnet (port 23).

For the DXP HD 4K Plus series, use the **Extron DXP HD 4K Plus Series** module instead. It also shows the current routing.

## Setup

Enter the address of the switcher. If the switcher has a password, enter the administrator or user password as well.

## Actions

| Action                     | What it does                                                                   |
| -------------------------- | ------------------------------------------------------------------------------ |
| Route input to output      | Connects an input to one output, for audio and video, only video or only audio |
| Route input to all outputs | Does the same for all outputs                                                  |
| Recall preset              | Recalls a preset saved in the switcher                                         |
| Save preset                | Saves the current routing to a preset                                          |

Input 0 disconnects the output.
The numbers can come from variables: switch the option to an expression, for example `$(custom:input)`.

## Limits

- There are no feedbacks. The module doesn't read the routing from the switcher.
- These are standard Extron SIS commands, so other Extron switchers may work too, but they are not tested.
