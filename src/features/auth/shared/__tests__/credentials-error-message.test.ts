import { it } from "node:test";
import assert from "node:assert/strict";
import { credentialsErrorMessage, SERVER_ERROR_MESSAGE, WRONG_DETAILS_MESSAGE } from "../auth-error-message";

it("shows one message for wrong details, disabled and locked accounts, and another for server failures", () => {
  // authorize() returns null for all of these, which NextAuth reports as CredentialsSignin.
  assert.equal(credentialsErrorMessage("CredentialsSignin"), "That email and password don't match.");
  assert.equal(WRONG_DETAILS_MESSAGE, "That email and password don't match.");
  // authorize() threw: NextAuth reports the thrown message, whatever it is.
  for (const code of ["Can't reach database server at `localhost:5433`", "Configuration", "Callback", "anything else"]) {
    assert.equal(credentialsErrorMessage(code), "Something went wrong on our side. Please try again in a moment.", code);
  }
  assert.equal(SERVER_ERROR_MESSAGE, "Something went wrong on our side. Please try again in a moment.");
  assert.equal(credentialsErrorMessage(null), "");
  assert.equal(credentialsErrorMessage(undefined), "");
});
