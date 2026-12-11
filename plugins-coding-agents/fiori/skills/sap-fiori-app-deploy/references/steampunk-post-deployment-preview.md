# Post-Deployment Steps — Preview a Deployed App on Steampunk (SAP BTP ABAP Environment)

After a **successful** deploy to a Steampunk system, opening the application preview often shows
**403 Forbidden**. This is expected and does **not** mean the deployment failed: the app is uploaded to the SAPUI5 ABAP Repository (the BSP application is created/updated), but it is not yet exposed to users.

On Steampunk you must additionally expose the app through **IAM (Identity & Access Management)** and a **Business Catalog**, which is done in **Eclipse ADT (ABAP Development Tools)** — not from the Fiori tooling / `npm run deploy`.

Complete the steps below in Eclipse, then reload the app in the browser; the 403 should be gone.

## Steps

### Step 1. Create an IAM App

1. In Eclipse, open the **Project Explorer**, locate your package, and select it.
2. Right-click the package and select **Refresh** (or press `F5`). The BSP Library and BSP Application objects should now appear.
3. Right-click the package and select **New → Other → ABAP Repository Object**.
4. In the ABAP Repository Object wizard, enter `IAM` in the **Filter** field.
5. Select **IAM App** and click **Next**.
6. In the **Create IAM App** dialog, provide the **Name** and **Description**, then click **Next**.

   **Note:** Use the same name as the application module name specified during application generation. You can find the module name in the generated application's `README.md` file.

7. In the **Selection of Transport Request** dialog, verify the transport request number and click **Finish**.
8. Refresh the package in Project Explorer (or press `F5`). The newly created IAM App should now appear under your package.

### Step 2. Create and Assign a Business Catalog

#### Option A: Create a New Business Catalog

If you have not already created a Business Catalog, select the link **Create a new Business Catalog and assign the App to it**.

1. In the **New Business Catalog** dialog, enter a **Name** and **Description**, then click **Next**.
2. Verify the transport request number and click **Finish**.
3. In the **Business Catalog App Assignment** screen, accept the suggested **Name** and **Description**, then click **Next**.
4. Verify the transport request number and click **Finish**.

#### Option B: Use an Existing Business Catalog

If you have already created a Business Catalog, follow these steps to assign the application to it:

1. In the **Project Explorer**, navigate to your package → **Cloud Identity and Access Management → IAM Apps**.
2. Open the IAM App that you created earlier.
3. Locate the **Business Catalog** field, place the cursor in the text field, and press `Ctrl + Space` to display the available Business Catalogs.
4. Select the Business Catalog you want to use.
5. Click **Next**.
6. On the **Business Catalog App Assignment** screen, accept the suggested **Name** and **Description**, then click **Next**.
7. Verify the transport request number and click **Finish**.

**Note:** If the Business Catalog assignment wizard provides the option **Assign the App to an existing Business Catalog**, select this option before proceeding with the assignment.

### Step 3. Publish the Business Catalog Locally

1. Open the newly created Business Catalog.
2. Click **Publish Locally**.

### Step 4. Configure and Publish the IAM Catalog Locally

1. Open the IAM App and navigate to the **Services** tab.
2. Click the **Insert** icon to open the **Find Service** dialog.
3. In the **Service Type** field, select `OData V4`.
4. In the **Service Name** field:
   - Locate and select the service that was selected during application generation.
5. Click **OK** to add the service.
6. Save the changes by pressing `Ctrl + S`.
7. Click **Publish Locally**.

### Step 5. Preview the Application

Once the IAM App and Business Catalog have been configured and published locally, open the deployed application in the browser to preview it.


## References
- IAM app: [Defining an IAM App for a Business Service](https://help.sap.com/docs/abap-cloud/abap-development-tools-user-guide/creating-app?locale=en-US)

- Business Catalog: [Creating a Business Catalog](https://help.sap.com/docs/sap-btp-abap-environment/abap-environment/authorizations-business-user-creating-business-catalog?locale=en-US)